import urllib.request
import os
import ssl

ssl._create_default_https_context = ssl._create_unverified_context

def download_asl_images():
    signs_dir = 'static/signs'
    os.makedirs(signs_dir, exist_ok=True)
    
    letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    base_url = "https://raw.githubusercontent.com/grassknoted/Unvoiced/master/Test%20Images/"
    
    for l in letters:
        filename = f"{l}.png" # We will save as png to match app.js expectation
        url = f"{base_url}{l}_test.jpg"
        save_path = os.path.join(signs_dir, l.lower() + ".png")
        
        try:
            print(f"Downloading {l} from {url}...")
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=10) as response:
                with open(save_path, 'wb') as f:
                    f.write(response.read())
            print(f"Successfully saved to {save_path}")
        except Exception as e:
            print(f"Failed to download {l}: {e}")

if __name__ == "__main__":
    download_asl_images()
