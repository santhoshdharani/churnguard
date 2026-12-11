
import pandas as pd

# 1. Load dataset
df = pd.read_csv("data/raw/Telco-Customer-Churn.csv")

# 2. Display first 5 rows
print("\nFIRST FIVE RECORDS")
print(df.head())

# 3. Dataset dimensions
print("\nDATASET SHAPE")
print(df.shape)

# 4. Column names
print("\nCOLUMN NAMES")
print(df.columns.tolist())

# 5. Dataset information
print("\nDATASET INFORMATION")
df.info()

# 6. Statistical summary
print("\nSTATISTICAL SUMMARY")
print(df.describe(include="all"))

# 7. Check missing values
print("\nMISSING VALUES")
print(df.isnull().sum())

# 8. Check target distribution
print("\nCHURN DISTRIBUTION")
print(df["Churn"].value_counts())

# 9. Check duplicate records
print("\nDUPLICATE RECORDS")
print(df.duplicated().sum())
