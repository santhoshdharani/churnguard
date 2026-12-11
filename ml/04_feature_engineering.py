
import pandas as pd

from sklearn.model_selection import train_test_split

# STEP 1: Load cleaned dataset
df = pd.read_csv(
    "data/processed/cleaned_customer_data.csv"
)

print("Dataset loaded successfully!")
print("Original shape:", df.shape)


# STEP 2: Remove customerID
# It is an identifier, not a useful predictive feature.
df = df.drop(columns=["customerID"])


# STEP 3: Convert target column into numbers
# No = 0, Yes = 1
df["Churn"] = df["Churn"].map({
    "No": 0,
    "Yes": 1
})

print("\nTarget column after encoding:")
print(df["Churn"].value_counts())


# STEP 4: Separate input features and target
X = df.drop(columns=["Churn"])
y = df["Churn"]

print("\nInput features shape:", X.shape)
print("Target shape:", y.shape)


# STEP 5: Convert categorical columns into numerical columns
X = pd.get_dummies(
    X,
    drop_first=True,
    dtype=int
)

print("\nAfter encoding:")
print("Feature shape:", X.shape)
print("\nEncoded column names:")
print(X.columns.tolist())


# STEP 6: Split dataset into training and testing data
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

print("\nTRAINING AND TESTING DATA")
print("X_train:", X_train.shape)
print("X_test:", X_test.shape)
print("y_train:", y_train.shape)
print("y_test:", y_test.shape)


# STEP 7: Save prepared datasets
X_train.to_csv(
    "data/processed/X_train.csv",
    index=False
)

X_test.to_csv(
    "data/processed/X_test.csv",
    index=False
)

y_train.to_csv(
    "data/processed/y_train.csv",
    index=False
)

y_test.to_csv(
    "data/processed/y_test.csv",
    index=False
)

print("\nFeature engineering completed successfully!")
print("Training and testing datasets saved!")
