import tensorflow as tf
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.layers import Dense, GlobalAveragePooling2D, Dropout
from tensorflow.keras.models import Model
from tensorflow.keras.optimizers import Adam
import os

# Set working directory to the script's location
os.chdir(os.path.dirname(os.path.abspath(__file__)))

# Define paths
DATASET_PATH = 'dataset/train'
MODEL_SAVE_PATH = 'model/skin_tone_model.h5'

# Create model directory if it doesn't exist
if not os.path.exists('model'):
    os.makedirs('model')

# 1. Data preprocessing & Augmentation
print("Preparing data generators...")
datagen = ImageDataGenerator(
    rescale=1./255,
    validation_split=0.2,
    rotation_range=20,
    zoom_range=0.2,
    horizontal_flip=True
)

train_generator = datagen.flow_from_directory(
    DATASET_PATH,
    target_size=(224, 224),
    batch_size=32,
    class_mode='categorical',
    subset='training'
)

validation_generator = datagen.flow_from_directory(
    DATASET_PATH,
    target_size=(224, 224),
    batch_size=32,
    class_mode='categorical',
    subset='validation'
)

print(f"Classes found: {train_generator.class_indices}")

# 2. Transfer Learning with MobileNetV2
print("Loading MobileNetV2 base model...")
base_model = MobileNetV2(weights='imagenet', include_top=False, input_shape=(224, 224, 3))
base_model.trainable = False  # Freeze base layers

# 3. Add custom head
x = base_model.output
x = GlobalAveragePooling2D()(x)
x = Dense(128, activation='relu')(x)
x = Dropout(0.3)(x)
predictions = Dense(3, activation='softmax')(x)

model = Model(inputs=base_model.input, outputs=predictions)

# 4. Compile (Initial Phase)
model.compile(
    optimizer=Adam(learning_rate=0.0001),
    loss='categorical_crossentropy',
    metrics=['accuracy']
)

# 5. Phase 1: Train Custom Head
print("\n--- PHASE 1: Training Head ---")
model.fit(
    train_generator,
    epochs=15,
    validation_data=validation_generator,
    verbose=1
)

# 6. Phase 2: Fine-Tuning (Unfreeze top 20 layers)
print("\n--- PHASE 2: Fine-Tuning ---")
base_model.trainable = True
for layer in base_model.layers[:-20]:
    layer.trainable = False

# Re-compile with lower learning rate for fine-tuning
model.compile(
    optimizer=Adam(learning_rate=0.00001),
    loss='categorical_crossentropy',
    metrics=['accuracy']
)

history = model.fit(
    train_generator,
    epochs=10,
    validation_data=validation_generator,
    verbose=1
)

# 7. Save model
model.save(MODEL_SAVE_PATH)
print(f"Model saved successfully to {MODEL_SAVE_PATH}")

# Print final metrics
train_acc = history.history['accuracy'][-1]
val_acc = history.history['val_accuracy'][-1]
print("\n" + "="*30)
print(f"Final training accuracy:   {train_acc*100:.2f}%")
print(f"Final validation accuracy: {val_acc*100:.2f}%")
print("="*30)
print(f"Mapping: {train_generator.class_indices}")
