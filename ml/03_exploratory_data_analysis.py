
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from pathlib import Path

# ---------------------------------------
# 1. LOAD CLEANED DATASET
# ---------------------------------------

df = pd.read_csv("data/processed/cleaned_customer_data.csv")

print("Dataset loaded successfully!")
print("Dataset shape:", df.shape)

# Convert churn into numerical values
df["ChurnFlag"] = (df["Churn"] == "Yes").astype(int)

sns.set_theme(style="whitegrid")

# Create folder to save graphs
Path("reports/figures").mkdir(parents=True, exist_ok=True)

# ---------------------------------------
# 2. CHURN DISTRIBUTION
# ---------------------------------------

print("\nCHURN DISTRIBUTION")
print(df["Churn"].value_counts())

print("\nCHURN PERCENTAGE")
print(df["Churn"].value_counts(normalize=True) * 100)

plt.figure(figsize=(7, 5))

sns.countplot(data=df, x="Churn")

plt.title("Customer Churn Distribution")
plt.xlabel("Churn Status")
plt.ylabel("Number of Customers")

plt.savefig("reports/figures/01_churn_distribution.png")
plt.show()
plt.close()

# ---------------------------------------
# 3. CONTRACT TYPE VS CHURN
# ---------------------------------------

contract_churn = (
    df.groupby("Contract")["ChurnFlag"]
    .mean()
    .mul(100)
    .reset_index(name="ChurnRate")
)

print("\nCONTRACT TYPE VS CHURN RATE")
print(contract_churn)

plt.figure(figsize=(8, 5))

sns.barplot(
    data=contract_churn,
    x="Contract",
    y="ChurnRate"
)

plt.title("Churn Rate by Contract Type")
plt.xlabel("Contract Type")
plt.ylabel("Churn Rate (%)")

plt.savefig("reports/figures/02_contract_churn.png")
plt.show()
plt.close()

# ---------------------------------------
# 4. TENURE VS CHURN
# ---------------------------------------

plt.figure(figsize=(8, 5))

sns.histplot(
    data=df,
    x="tenure",
    hue="Churn",
    bins=30,
    multiple="stack"
)

plt.title("Customer Tenure Distribution by Churn")
plt.xlabel("Tenure (Months)")
plt.ylabel("Number of Customers")

plt.savefig("reports/figures/03_tenure_churn.png")
plt.show()
plt.close()

# ---------------------------------------
# 5. MONTHLY CHARGES VS CHURN
# ---------------------------------------

plt.figure(figsize=(8, 5))

sns.boxplot(
    data=df,
    x="Churn",
    y="MonthlyCharges"
)

plt.title("Monthly Charges vs Customer Churn")
plt.xlabel("Churn Status")
plt.ylabel("Monthly Charges")

plt.savefig("reports/figures/04_monthly_charges.png")
plt.show()
plt.close()

# ---------------------------------------
# 6. PAYMENT METHOD VS CHURN
# ---------------------------------------

payment_churn = (
    df.groupby("PaymentMethod")["ChurnFlag"]
    .mean()
    .mul(100)
    .reset_index(name="ChurnRate")
)

print("\nPAYMENT METHOD VS CHURN RATE")
print(payment_churn.sort_values(
    by="ChurnRate",
    ascending=False
))

plt.figure(figsize=(10, 5))

sns.barplot(
    data=payment_churn,
    x="PaymentMethod",
    y="ChurnRate"
)

plt.title("Churn Rate by Payment Method")
plt.xlabel("Payment Method")
plt.ylabel("Churn Rate (%)")
plt.xticks(rotation=20)

plt.tight_layout()

plt.savefig("reports/figures/05_payment_churn.png")
plt.show()
plt.close()

print("\nEDA COMPLETED SUCCESSFULLY!")
print("All graphs saved inside reports/figures/")
