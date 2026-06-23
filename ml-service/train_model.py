import pandas as pd
import joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
import os

def train():
    file_name = "diabetes_prediction_dataset.csv"
    if not os.path.exists(file_name):
        print(f"Error: {file_name} not found!")
        return

    df = pd.read_csv(file_name)
    
    Y = df['diabetes']
    X = df.drop('diabetes', axis=1)

    # One-hot encoding for 'gender' and 'smoking_history'
    X = pd.get_dummies(X, columns=['gender', 'smoking_history'], drop_first=True)
    model_columns = list(X.columns)

    X_train, X_test, Y_train, Y_test = train_test_split(X, Y, test_size=0.2, random_state=42)

    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, Y_train)

    # Save model and columns
    joblib.dump(model, 'model.pkl')
    joblib.dump(model_columns, 'model_columns.pkl')
    print("New model and columns saved successfully!")
    print(f"Features trained: {model_columns}")

if __name__ == "__main__":
    train()
