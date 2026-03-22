import kagglehub

# Download latest version
path = kagglehub.dataset_download("rithviksreenish/asl-hand-keypoints")

print("Path to dataset files:", path)
print("Note: You can use these 0-9 and A-Z image files to train your Action Detection LSTM model or place them in static/signs/ for