import cv2
import numpy as np
import sys
import argparse
import json

def detect_skin_tone(image_path):
    img = cv2.imread(image_path)
    if img is None:
        return "medium" # Fallback
        
    img = cv2.resize(img, (200, 200))
    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)

    avg_color = np.mean(img.reshape(-1, 3), axis=0)
    brightness = np.mean(avg_color)

    if brightness > 180:
        return "light"
    elif brightness > 120:
        return "medium"
    else:
        return "dark"

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument('--image', required=True)
    args = parser.parse_args()
    
    tone = detect_skin_tone(args.image)
    print(json.dumps({"skinTone": tone}))
