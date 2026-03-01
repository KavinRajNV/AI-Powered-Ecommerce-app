import cv2
import math
import argparse
import json
import os
import numpy as np

def get_face_box(net, frame, conf_threshold=0.7):
    frame_opencv_dnn = frame.copy()
    frame_height = frame_opencv_dnn.shape[0]
    frame_width = frame_opencv_dnn.shape[1]
    blob = cv2.dnn.blobFromImage(frame_opencv_dnn, 1.0, (300, 300), [104, 117, 123], True, False)

    net.setInput(blob)
    detections = net.forward()
    face_boxes = []
    for i in range(detections.shape[2]):
        confidence = detections[0, 0, i, 2]
        if confidence > conf_threshold:
            x1 = int(detections[0, 0, i, 3] * frame_width)
            y1 = int(detections[0, 0, i, 4] * frame_height)
            x2 = int(detections[0, 0, i, 5] * frame_width)
            y2 = int(detections[0, 0, i, 6] * frame_height)
            face_boxes.append([x1, y1, x2, y2])
    return frame_opencv_dnn, face_boxes

def detect_skin_tone(face_roi):
    # Resize for faster processing and consistency
    roi = cv2.resize(face_roi, (100, 100))
    roi = cv2.cvtColor(roi, cv2.COLOR_BGR2RGB)

    avg_color = np.mean(roi.reshape(-1, 3), axis=0)
    brightness = np.mean(avg_color)

    if brightness > 180:
        return "light"
    elif brightness > 120:
        return "medium"
    else:
        return "dark"

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--image', required=True)
    parser.add_argument('--model_path', required=True)
    args = parser.parse_args()

    # Model file paths
    face_proto = os.path.join(args.model_path, "opencv_face_detector.pbtxt")
    face_model = os.path.join(args.model_path, "opencv_face_detector_uint8.pb")
    age_proto = os.path.join(args.model_path, "age_deploy.prototxt")
    age_model = os.path.join(args.model_path, "age_net.caffemodel")
    gender_proto = os.path.join(args.model_path, "gender_deploy.prototxt")
    gender_model = os.path.join(args.model_path, "gender_net.caffemodel")

    # Load models
    face_net = cv2.dnn.readNetFromTensorflow(face_model, face_proto)
    age_net = cv2.dnn.readNet(age_model, age_proto)
    gender_net = cv2.dnn.readNet(gender_model, gender_proto)

    MODEL_MEAN_VALUES = (78.4263377603, 87.7689143744, 114.895847746)
    age_list = ['(0-2)', '(4-6)', '(8-12)', '(15-20)', '(25-32)', '(38-43)', '(48-53)', '(60-100)']
    gender_list = ['Male', 'Female']

    # Load image
    frame = cv2.imread(args.image)
    if frame is None:
        print(json.dumps({"success": False, "error": "Image not found"}))
        return

    # Detection
    _, face_boxes = get_face_box(face_net, frame)
    if not face_boxes:
        print(json.dumps({"success": False, "error": "No face detected"}))
        return

    # Use the largest face box (primary subject)
    face_boxes = sorted(face_boxes, key=lambda x: (x[2]-x[0])*(x[3]-x[1]), reverse=True)
    x1, y1, x2, y2 = face_boxes[0]
    padding = 20
    face_roi = frame[max(0, y1-padding):min(y2+padding, frame.shape[0]-1), 
                     max(0, x1-padding):min(x2+padding, frame.shape[1]-1)]

    # Detect Skin Tone
    skin_tone = detect_skin_tone(face_roi)

    # Predict Gender
    blob = cv2.dnn.blobFromImage(face_roi, 1.0, (227, 227), MODEL_MEAN_VALUES, swapRB=False)
    gender_net.setInput(blob)
    gender_preds = gender_net.forward()
    gender = gender_list[gender_preds[0].argmax()]

    # Predict Age
    age_net.setInput(blob)
    age_preds = age_net.forward()
    age = age_list[age_preds[0].argmax()]
    # Normalize age string
    age = age.replace('(', '').replace(')', '')

    # Output JSON
    result = {
        "success": True,
        "analysis": {
            "gender": gender,
            "ageGroup": age,
            "skinTone": skin_tone
        }
    }
    print(json.dumps(result))

if __name__ == "__main__":
    main()
