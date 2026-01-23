"""
Quick script to test which Gemini models are available with your API key.
Run this to find a working model.
"""
import google.generativeai as genai
from dotenv import load_dotenv
import os

load_dotenv()
genai.configure(api_key=os.getenv('GOOGLE_API_KEY'))

print("Testing available Gemini models...\n")

# List of models to try
models_to_try = [
    'gemini-pro',
    'gemini-1.5-pro',
    'gemini-1.5-flash',
    'models/gemini-pro',
    'models/gemini-1.5-pro',
    'models/gemini-1.5-flash',
]

for model_name in models_to_try:
    try:
        print(f"Testing: {model_name}...", end=" ")
        model = genai.GenerativeModel(model_name)
        response = model.generate_content("Say 'working'")
        print(f"✓ WORKS! Response: {response.text[:50]}")
        print(f"\n*** USE THIS MODEL: {model_name} ***\n")
        break
    except Exception as e:
        error_msg = str(e)[:100]
        print(f"✗ Failed: {error_msg}")

print("\nDone!")
