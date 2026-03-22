import urllib.request
import os
import ssl
import time

# Bypass SSL verification for legacy sites if needed
ssl._create_default_https_context = ssl._create_unverified_context

def download_asl_alphabet():
    signs_dir = 'static/signs'
    os.makedirs(signs_dir, exist_ok=True)
    
    letters = 'abcdefghijklmnopqrstuvwxyz'
    user_agent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    
    for l in letters:
        filename = f"{l}.gif"
        save_path = os.path.join(signs_dir, filename)
        
        # Primary source: Lifeprint (well-known ASL resource)
        # Note: some letters have different paths on lifeprint
        urls = [
            f"https://www.lifeprint.com/asl101/gifs/{l}/{l}.gif",
            f"https://www.lifeprint.com/asl101/gifs-{l}/{l}.gif"
        ]
        
        success = False
        for url in urls:
            try:
                print(f"Attempting to download {l} from {url}...")
                req = urllib.request.Request(url, headers={'User-Agent': user_agent})
                with urllib.request.urlopen(req, timeout=10) as response:
                    with open(save_path, 'wb') as f:
                        f.write(response.read())
                
                # Check if file is small (sometimes error pages are returned as small files)
                if os.path.getsize(save_path) > 2000:
                    print(f"Successfully downloaded {filename}")
                    success = True
                    break
                else:
                    print(f"File too small for {l}, retrying...")
            except Exception as e:
                print(f"Could not download {l} from {url}: {e}")
            
        if not success:
            print(f"Failed to find a good GIF for {l}. Falling back to search or existing PNG.")

if __name__ == "__main__":
    download_asl_alphabet()
