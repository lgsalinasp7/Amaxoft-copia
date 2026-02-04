import json

try:
    with open('scripts/ads-output.json', 'r', encoding='utf-16le') as f:
        content = f.read()
    
    # Remove the first line "Total advertisements: X"
    lines = content.split('\n')
    json_str = '\n'.join(lines[1:])
    
    data = json.loads(json_str)
    print(json.dumps(data, indent=2))
except Exception as e:
    print(f"Error: {e}")
    # Try utf-8
    try:
        with open('scripts/ads-output.json', 'r', encoding='utf-8') as f:
            content = f.read()
        lines = content.split('\n')
        json_str = '\n'.join(lines[1:])
        data = json.loads(json_str)
        print(json.dumps(data, indent=2))
    except Exception as e2:
        print(f"Error with utf-8 as well: {e2}")
