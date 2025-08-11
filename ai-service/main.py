import os
import json
from fastapi import FastAPI, File, UploadFile
from fastapi.responses import JSONResponse
from ultralytics import YOLO

app = FastAPI()

# Load nutrition data
with open("nutrition_data.json", "r") as f:
    nutrition_data = json.load(f)

# Create TEMP_DIR (outside ai-service folder)
BASE_DIR = os.path.dirname(os.path.dirname(__file__))  # Go up one level from ai-service
TEMP_DIR = os.path.join(BASE_DIR, "temp")
os.makedirs(TEMP_DIR, exist_ok=True)

# Load YOLO model
model = YOLO("yolov8n.pt")  # Replace with your custom model if needed

@app.post("/predict/")
async def predict(file: UploadFile = File(...)):
    # Save uploaded file to temp folder with original extension
    file_path = os.path.join(TEMP_DIR, file.filename)
    with open(file_path, "wb") as buffer:
        buffer.write(await file.read())

    # YOLO prediction
    results = model(file_path)
    detections = results[0].boxes.data.tolist()

    # Extract predictions
    predictions = []
    for detection in detections:
        class_id = int(detection[5])
        class_name = model.names[class_id]
        if class_name in nutrition_data:
            predictions.append({
                "food": class_name,
                "nutrition": nutrition_data[class_name]
            })

    return JSONResponse(content={"predictions": predictions, "file_path": file_path})
