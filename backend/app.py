import torch
import timm
import torchvision.transforms as transforms
from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image
import google.generativeai as genai
import os

genai.configure(api_key="AIzaSyCwfWp-F2jQWB-5Y8ewYsBz3FJPguS32lM")


app = Flask(__name__)
CORS(app)

DATASET_PATH = r"D:\ameeti2-20240921T044205Z-001\ameeti2\sem6\ai_project\dataset" 

def get_species_labels():
    if not os.path.exists(DATASET_PATH):
        return []

    species_list = [folder.capitalize() for folder in sorted(os.listdir(DATASET_PATH)) if os.path.isdir(os.path.join(DATASET_PATH, folder))]
    return species_list

class_labels = get_species_labels()

@app.route("/chatbot", methods=["POST"])
def chatbot():
    user_input = request.json.get("message", "")

    try:
        model = genai.GenerativeModel("gemini-1.5-pro")
        response = model.generate_content(user_input)
        return jsonify({"response": response.text})
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    

device = "cuda" if torch.cuda.is_available() else "cpu" 
model = timm.create_model("efficientnet_b0", pretrained=False, num_classes=90)
model.load_state_dict(torch.load("animal_model.pth", map_location=device))
model.to(device)
model.eval()


transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize([0.5], [0.5])
])      

@app.route("/predict", methods=["POST"])
def predict():
    if "image" not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    image = request.files["image"]
    img = Image.open(image).convert("RGB")
    img = transform(img).unsqueeze(0).to(device)

    with torch.no_grad():
        output = model(img)
        _, predicted = torch.max(output, 1)
        species = class_labels[predicted.item()]

    return jsonify({"species": species})

if __name__ == "__main__":
    app.run(debug=True)
