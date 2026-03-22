import urllib.request
import os
import ssl

ssl._create_default_https_context = ssl._create_unverified_context
os.makedirs('static/signs', exist_ok=True)

letters = 'abcdefghijklmnopqrstuvwxyz'
req = urllib.request.Request("https://www.lifeprint.com/asl101/gifs/a/a.gif", headers={'User-Agent': 'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req) as response:
        with open('static/signs/a.gif', 'wb') as f:
            f.write(response.read())
    print("Success A")
except Exception as e:
    print("Error:", e)

for l in letters:
    try:
        url = f"https://www.lifeprint.com/asl101/gifs/{l}/{l}.gif"
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req) as response, open(f'static/signs/{l}.gif', 'wb') as f:
            f.write(response.read())
        print(f"Downloaded {l}")
    except Exception as e:
        try:
            url = f"https://www.lifeprint.com/asl101/gifs-{l}/{l}.gif"
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req) as response, open(f'static/signs/{l}.gif', 'wb') as f:
                f.write(response.read())
            print(f"Downloaded {l}")
        except:
            print(f"Failed {l}")
