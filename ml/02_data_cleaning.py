
import pandas as pd
import numpy as np

# --------------------------------
# 1. LOAD ORIGINAL DATASET
# --------------------------------

df = pd.read_csv("data/raw/Telco-Customer-Churn.csv")

print("Original shape:", df.shape)

# --------------------------------
# 2. CHECK TOTAL CHARGES
# --------------------------------

print("\nBefore cleaning:")
print("TotalCharges datatype:", df["TotalCharges"].dtype)

# Remove leading/trailing spaces
df["TotalCharges"] = df["TotalCharges"].str.strip()

# Convert blank strings into NaN and convert to numeric
df["TotalCharges"] = pd.to_numeric(
    df["TotalCharges"],
    errors="coerce"
)

print("\nAfter conversion:")
print("TotalCharges datatype:", df["TotalCharges"].dtype)
print("Missing TotalCharges:", df["TotalCharges"].isnull().sum())

# --------------------------------
# 3. INSPECT MISSING RECORDS
# --------------------------------

print("\nRecords with missing TotalCharges:")
print(df[df["TotalCharges"].isnull()])

# --------------------------------
# 4. FILL MISSING VALUES
# --------------------------------

# Inspect whether missing values belong to new customers
print("\nTenure of missing records:")
print(df.loc[df["TotalCharges"].isnull(), "tenure"].value_counts())

# These records represent new customers with zero tenure.
# Their total charges are logically zero.
df["TotalCharges"] = df["TotalCharges"].fillna(0)

# --------------------------------
# 5. CHECK DUPLICATES
# --------------------------------

print("\nDuplicate records:", df.duplicated().sum())

# --------------------------------
# 6. CHECK MISSING VALUES
# --------------------------------

print("\nMissing values after cleaning:")
print(df.isnull().sum())

# --------------------------------
# 7. CHECK DATA TYPES
# --------------------------------

print("\nFinal data types:")
print(df.dtypes)

# --------------------------------
# 8. BASIC STATISTICS
# --------------------------------

print("\nTenure average:", np.mean(df["tenure"]))
print("Monthly Charges average:", np.mean(df["MonthlyCharges"]))
print("Total Charges average:", np.mean(df["TotalCharges"]))

# --------------------------------
# 9. SAVE CLEANED DATASET
# --------------------------------

df.to_csv(
    "data/processed/cleaned_customer_data.csv",
    index=False
)

print("\nCleaned dataset saved successfully!")

print("Final shape:", df.shape)
