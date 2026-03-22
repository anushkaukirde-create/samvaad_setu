import urllib.request
import os
import ssl

ssl._create_default_https_context = ssl._create_unverified_context
os.makedirs('static/signs', exist_ok=True)

word_signs = {
    'hello': 'https://media.giphy.com/media/3o7TKNKOfKlIhbD3gY/giphy.gif',
    'help': 'https://media.giphy.com/media/l0MYQo0iDSTlnRifK/giphy.gif',
    'thanks': 'https://media.giphy.com/media/l0MYMfRvCM6tNliqA/giphy.gif',
    'yes': 'https://media.giphy.com/media/l0MYD9S8L3vAtMbeo/giphy.gif',
    'no': 'https://media.giphy.com/media/3o7TKsycMAh4NoMLg4/giphy.gif',
    'emergency': 'https://www.lifeprint.com/asl101/gifs-animated/emergency.gif',
    'hospital': 'https://media.giphy.com/media/3o7TKQZUxQ0rKVz6uI/giphy.gif',
    'food': 'https://media.giphy.com/media/l0MYDpvP2YLAiaT72/giphy.gif',
    'water': 'https://media.giphy.com/media/l0MYByR7S93E0n3CE/giphy.gif'
}

for word, url in word_signs.items():
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req) as response:
            with open(f'static/signs/{word}.gif', 'wb') as f:
                f.write(response.read())
        print(f"Downloaded {word}")
    except Exception as e:
        print(f"Failed {word}: {e}")
