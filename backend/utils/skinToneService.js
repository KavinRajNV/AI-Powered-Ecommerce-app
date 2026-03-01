import { spawn } from 'child_process';
import path from 'path';

/**
 * Calls the Python skin tone prediction script
 * @param {string} imagePath - Absolute path to the image
 * @returns {Promise<Object>} - { skinTone: string, confidence: number }
 */
const predictSkinTone = (imagePath) => {
    return new Promise((resolve, reject) => {
        const pythonPath = 'python'; // or 'python3' depending on environment
        const scriptPath = path.join(process.cwd(), 'ml', 'skin_tone', 'predict.py');

        const pythonProcess = spawn(pythonPath, [scriptPath, imagePath]);

        let output = '';
        let errorOutput = '';

        pythonProcess.stdout.on('data', (data) => {
            output += data.toString();
        });

        pythonProcess.stderr.on('data', (data) => {
            errorOutput += data.toString();
        });

        pythonProcess.on('close', (code) => {
            if (code !== 0) {
                console.error(`Python script exited with code ${code}. Error: ${errorOutput}`);
                return resolve({ skinTone: "Medium", confidence: 0 }); // Fallback
            }

            try {
                // The predict.py script prints a JSON string at the end
                // We might need to find the JSON part if there are other prints
                const jsonMatch = output.match(/\{.*\}/);
                if (jsonMatch) {
                    const result = JSON.parse(jsonMatch[0]);

                    // STEP 2: Confidence Logic
                    if (result.confidence < 0.6) {
                        return resolve({ skinTone: "Medium", confidence: result.confidence });
                    }

                    return resolve(result);
                } else {
                    console.error("No JSON output found from predict.py");
                    resolve({ skinTone: "Medium", confidence: 0 });
                }
            } catch (e) {
                console.error("Failed to parse ML output:", e);
                resolve({ skinTone: "Medium", confidence: 0 });
            }
        });
    });
};

export { predictSkinTone };
