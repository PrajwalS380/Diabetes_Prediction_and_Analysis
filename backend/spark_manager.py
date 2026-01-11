import sys
import os
from pyspark.sql import SparkSession

def get_spark_session(app_name="HealthcareAnalytics"):
    """
    Creates or retrieves a SparkSession.
    Configures it for local execution.
    """
    # Set python executable for worker to ensure consistency in venv
    os.environ['PYSPARK_PYTHON'] = sys.executable
    os.environ['PYSPARK_DRIVER_PYTHON'] = sys.executable

    builder = SparkSession.builder \
        .appName(app_name) \
        .master("local[*]") \
        .config("spark.driver.memory", "4g") \
        .config("spark.sql.shuffle.partitions", "10") \
        .config("spark.ui.showConsoleProgress", "false")

    try:
        spark = builder.getOrCreate()
        spark.sparkContext.setLogLevel("ERROR")
        return spark
    except Exception as e:
        print(f"Error creating SparkSession: {e}")
        raise e
