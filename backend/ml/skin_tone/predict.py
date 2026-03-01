import tensorflow as tf
import numpy as np
import cv2
import sys
import os

# Class mapping from model indices to descriptive names
# ImageDataGenerator.flow_from_directory uses alphabetical order: Black, Brown, White
CLASS_MAP = {
    0: "Dark",
    1: "Medium",
    2: "Light"
}

def predict_skin_tone(img_path):
    """
    Predicts the skin tone of a person in the given image.
    Uses Haar Cascades for face detection/cropping and a pre-trained CNN for classification.
    """
    # Determine base directory
    base_dir = os.path.dirname(os.path.abspath(__file__))
    model_path = os.path.join(base_dir, 'model', 'skin_tone_model.h5')

    if not os.path.exists(model_path):
        return {"error": f"Model file not found at {model_path}. Please run train_model.py first."}

    # Load image
    img = cv2.imread(img_path)
    if img is None:
        return {"error": f"Could not read image at {img_path}"}

    # 1. Face detection & cropping (Robustness step)
    face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    faces = face_cascade.detectMultiScale(gray, 1.3, 5)

    # Use first face found, or fallback to the full image
    if len(faces) > 0:
        x, y, w, h = faces[0]
        # Crop slightly wider for context
        pad_h = int(h * 0.1)
        pad_w = int(w * 0.1)
        # Slicing: img[y:y+h, x:x+w]
        img_cropped = img[max(0, y-pad_h):min(img.shape[0], y+h+pad_h), 
                          max(0, x-pad_w):min(img.shape[1], x+w+pad_w)]
    else:
        # Fallback to full image if no face detected
        img_cropped = img
    
    # 2. Preprocessing for MobileNetV2
    img_rgb = cv2.cvtColor(img_cropped, cv2.COLOR_BGR2RGB)
    img_resized = cv2.resize(img_rgb, (224, 224))
    img_array = img_resized / 255.0
    img_array = np.expand_dims(img_array, axis=0)

    # 3. Model Inference
    try:
        model = tf.keras.models.load_model(model_path)
        predictions = model.predict(img_array, verbose=0)
        class_idx = np.argmax(predictions[0])
        confidence = float(np.max(predictions[0]))

        return {
            "skinTone": CLASS_MAP[class_idx],
            "confidence": round(confidence, 4)
        }
    except Exception as e:
        return {"error": f"Prediction failed: {str(e)}"}

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python predict.py <image_path>")
    else:
        path = sys.argv[1]
        if not os.path.isabs(path):
            path = os.path.abspath(path)
        
        result = predict_skin_tone(path)
        print(result)
