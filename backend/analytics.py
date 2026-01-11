from pyspark.sql.functions import col, count, avg, to_timestamp, date_format, when
from pyspark.ml.clustering import KMeans
from pyspark.ml.feature import VectorAssembler

class DiseaseAnalytics:
    def __init__(self, spark, dataset_path="backend/data/diabetes_data.csv"):
        self.spark = spark
        self.dataset_path = dataset_path
        self.df = None

    def load_data(self):
        if self.df is None:
            self.df = self.spark.read.csv(self.dataset_path, header=True, inferSchema=True)
            self.df = self.df.withColumn("timestamp", to_timestamp(col("timestamp"), "yyyy-MM-dd HH:mm:ss"))
            # Cache the dataset in memory to speed up subsequent queries (e.g. filtering)
            self.df.cache()
            print("Spark Dataset Cached in Memory")
        return self.df

    def get_filtered_df(self, filters=None):
        df = self.load_data()
        if filters:
            if filters.get("gender") and filters["gender"] != "All":
                df = df.filter(col("gender") == filters["gender"])
            if filters.get("region") and filters["region"] != "All":
                df = df.filter(col("region") == filters["region"])
            if filters.get("min_age"):
                df = df.filter(col("age") >= int(filters["min_age"]))
            if filters.get("max_age"):
                df = df.filter(col("age") <= int(filters["max_age"]))
        return df

    def get_regional_hotspots(self, filters=None):
        # BASIC: Group by Region
        df = self.get_filtered_df(filters)
        return df.filter(col("outcome") == 1) \
            .groupBy("region") \
            .agg(count("*").alias("case_count"), avg("age").alias("avg_age"), avg("bmi").alias("avg_bmi")) \
            .orderBy(col("case_count").desc())

    def detect_ml_patterns(self, filters=None):
        # ADVANCED: Use K-Means to find patterns in Age/BMI/Glucose space
        
        # Simple caching for default view (no active filters) to speed up initial load
        is_default_view = (not filters) or (
            filters.get("gender") == "All" and 
            filters.get("region") == "All" and 
            (not filters.get("min_age") or int(filters.get("min_age")) == 0) and 
            (not filters.get("max_age") or int(filters.get("max_age")) == 120)
        )
        
        if is_default_view and hasattr(self, "_pattern_cache") and self._pattern_cache:
            print("Serving ML Patterns from Cache")
            return self._pattern_cache
            
        df = self.get_filtered_df(filters).na.drop()
        if df.count() < 10: return [] # Not enough data for clustering
        
        assembler = VectorAssembler(inputCols=["age", "bmi", "glucose_level"], outputCol="features")
        kmeans = KMeans(k=3, seed=1)
        model = kmeans.fit(assembler.transform(df))
        
        # Get cluster centers
        centers = model.clusterCenters()
        result = [{"cluster_id": i, "center_age": float(c[0]), "center_bmi": float(c[1]), "center_glucose": float(c[2])} for i, c in enumerate(centers)]
        
        if is_default_view:
            self._pattern_cache = result
            
        return result

    def get_seasonal_trends(self, filters=None):
        df = self.get_filtered_df(filters)
        return df.withColumn("month_year", date_format("timestamp", "yyyy-MM")) \
            .groupBy("month_year") \
            .agg(
                count(col("timestamp")).alias("total"),
                count(when(col("outcome") == 1, True)).alias("count"),
                count(when(col("glucose_level") > 140, True)).alias("risk")
            ) \
            .orderBy("month_year")

    def get_key_stats(self, filters=None):
        df = self.get_filtered_df(filters)
        total_patients = df.count()
        diabetes_cases = df.filter(col("outcome") == 1).count()
        avg_glucose = df.select(avg("glucose_level")).collect()[0][0]
        
        return {
            "total_patients": total_patients,
            "diabetes_cases": diabetes_cases,
            "prevalence_rate": round((diabetes_cases / total_patients) * 100, 2) if total_patients > 0 else 0,
            "avg_glucose": round(avg_glucose, 1) if avg_glucose else 0
        }
