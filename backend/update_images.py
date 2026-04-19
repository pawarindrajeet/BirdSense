"""
Run this to populate bird images in your database.
Command: python update_images.py
"""

from core.database import SessionLocal
from models.bird import Bird

def update_bird_images():
    db = SessionLocal()
    
    # High-quality URLs for your specific birds
    bird_images = {
        "Indian Peafowl": "https://images.unsplash.com/photo-1515589553490-67c1e555e003?auto=format&fit=crop&q=80&w=800",
        "Indian Robin": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Indian_Robin_%28Copsychus_fulicatus%29.jpg/800px-Indian_Robin_%28Copsychus_fulicatus%29.jpg",
        "Common Kingfisher": "https://images.unsplash.com/photo-1552728089-57168a14b8ab?auto=format&fit=crop&q=80&w=800",
        "Indian Eagle-Owl": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Indian_Eagle_Owl.jpg/800px-Indian_Eagle_Owl.jpg",
        "Rose-ringed Parakeet": "https://images.unsplash.com/photo-1544530018-888de87de97e?auto=format&fit=crop&q=80&w=800",
        "Red-vented Bulbul": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Red-vented_bulbul_%28Pycnonotus_cafer%29.jpg/800px-Red-vented_bulbul_%28Pycnonotus_cafer%29.jpg"
    }

    print("📸 Updating bird images in the database...")

    for name, url in bird_images.items():
        # Look up the bird in the database
        bird = db.query(Bird).filter(Bird.name.ilike(f"%{name}%")).first()
        
        if bird:
            bird.image_url = url
            print(f"✅ Added image for: {bird.name}")
        else:
            print(f"⚠️ Could not find '{name}' in database. Did you spell it differently?")

    # Save changes to the database
    db.commit()
    db.close()
    print("✨ All done! Go refresh your React Explore page.")

if __name__ == "__main__":
    update_bird_images()