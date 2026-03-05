import sys
import os
import logging
from datetime import datetime

# Add src directory to path
sys.path.append(os.path.join(os.getcwd(), 'src'))

from prediction_service import PredictionService

# Set up logging
logging.basicConfig(level=logging.INFO)

def test_prediction():
    print("--- Starting Prediction Verification ---")
    
    # Initialize service
    print("1. Initializing PredictionService...")
    service = PredictionService()
    
    # Verify models_loaded is False (assuming empty models dir)
    print(f"2. models_loaded status: {service.models_loaded}")
    
    # Attempt prediction
    print("3. Attempting to get prediction...")
    result = service.get_prediction(days_ahead=30, investment_amount=1000)
    
    # Verify results
    if result.get('success'):
        print("SUCCESS: Prediction generated successfully (Fallback to simulation worked).")
        print(f"   Current Price: ${result['current_price']:,.2f}")
        print(f"   Predicted Price: ${result['predictions']['final_prediction']:,.2f}")
        print(f"   Returns: {result['investment_analysis']['profit_loss_percent']:.2f}%")
        return True
    else:
        print(f"FAILED: {result.get('error')}")
        return False

if __name__ == "__main__":
    success = test_prediction()
    sys.exit(0 if success else 1)
