"""
Seed the database with 20 Indian bird species and an admin account.
Run: python seed.py  (from backend/ directory)
"""

import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))

from core.database import Base, engine, SessionLocal
from core.security import hash_password
from core.config import get_settings
from models.user import User, UserRole
from models.bird import Bird

settings = get_settings()

BIRDS = [
    dict(name="Indian Peafowl", scientific_name="Pavo cristatus", family="Phasianidae",
         type="Gamebird", region="Pan-India", habitat="Dry deciduous forests, grasslands",
         diet="Omnivorous — seeds, insects, reptiles", iucn_status="LC",
         avg_length_cm=100.0, avg_weight_kg=4.0, wingspan_cm=160.0, lifespan_years=20,
         breeding_season="April–September", clutch_size="4–8 eggs",
         conservation_status="Least Concern",
         description="The national bird of India, famous for its iridescent plumage and spectacular courtship display.",
         interesting_facts=["National bird of India","Tail is actually upper tail coverts","Females are called peahens"],
         tags=["National Bird","Grassland","Forest","Common"]),

    dict(name="Common Kingfisher", scientific_name="Alcedo atthis", family="Alcedinidae",
         type="Waterbird", region="Pan-India", habitat="Rivers, streams, ponds",
         diet="Fish, aquatic insects", iucn_status="LC",
         avg_length_cm=16.0, avg_weight_kg=0.04, wingspan_cm=25.0, lifespan_years=7,
         breeding_season="March–July", clutch_size="6–7 eggs",
         conservation_status="Least Concern",
         description="A brilliantly colored small bird found near water bodies across India.",
         interesting_facts=["Can dive at 40 km/h","Eyes adjust for underwater vision","Pairs mate for life"],
         tags=["Riverine","Colorful","Common"]),

    dict(name="Indian Robin", scientific_name="Copsychus fulicatus", family="Muscicapidae",
         type="Songbird", region="Pan-India", habitat="Open scrubland, gardens, dry fields",
         diet="Insects, worms", iucn_status="LC",
         avg_length_cm=16.0, avg_weight_kg=0.02, lifespan_years=5,
         breeding_season="February–June", clutch_size="3–5 eggs",
         conservation_status="Least Concern",
         description="A common garden bird with distinctive black plumage and chestnut belly in males.",
         interesting_facts=["Males hold tail upright while singing","Common in urban gardens","Strong territorial singer"],
         tags=["Common","Garden","Songbird"]),

    dict(name="Red-vented Bulbul", scientific_name="Pycnonotus cafer", family="Pycnonotidae",
         type="Songbird", region="Pan-India", habitat="Gardens, forests, urban areas",
         diet="Fruits, nectar, insects", iucn_status="LC",
         avg_length_cm=20.0, avg_weight_kg=0.03, lifespan_years=11,
         breeding_season="February–May", clutch_size="2–3 eggs",
         conservation_status="Least Concern",
         description="One of the most common Indian birds, recognized by its red vent and crest.",
         interesting_facts=["Excellent seed dispersers","Adapts well to urban environments","Loud cheerful call"],
         tags=["Common","Garden","Urban"]),

    dict(name="Rose-ringed Parakeet", scientific_name="Psittacula krameri", family="Psittacidae",
         type="Parrot", region="Pan-India", habitat="Forests, gardens, agricultural lands",
         diet="Seeds, fruits, flowers, nuts", iucn_status="LC",
         avg_length_cm=40.0, avg_weight_kg=0.12, wingspan_cm=48.0, lifespan_years=30,
         breeding_season="November–April", clutch_size="3–5 eggs",
         conservation_status="Least Concern",
         description="Bright green parrot with a distinctive rose-colored ring around the neck in males.",
         interesting_facts=["Can mimic human speech","Roosts in large flocks","Lives up to 30 years in captivity"],
         tags=["Colorful","Common","Parrot","Urban"]),

    dict(name="Brahminy Kite", scientific_name="Haliastur indus", family="Accipitridae",
         type="Raptor", region="South India", habitat="Coastal areas, wetlands, rivers",
         diet="Fish, carrion, small vertebrates", iucn_status="LC",
         avg_length_cm=48.0, avg_weight_kg=0.55, wingspan_cm=110.0, lifespan_years=20,
         breeding_season="December–April", clutch_size="1–3 eggs",
         conservation_status="Least Concern",
         description="A medium-sized raptor with distinctive chestnut and white plumage, often seen near water.",
         interesting_facts=["Sacred in Hindu mythology as Garuda","Kleptoparasitic — steals food from other birds","State bird of Jakarta"],
         tags=["Coastal","Sacred","Raptor"]),

    dict(name="Himalayan Monal", scientific_name="Lophophorus impejanus", family="Phasianidae",
         type="Gamebird", region="Himalayan", habitat="Alpine forests, open hillsides",
         diet="Tubers, roots, insects, berries", iucn_status="LC",
         avg_length_cm=70.0, avg_weight_kg=2.5, wingspan_cm=90.0, lifespan_years=10,
         breeding_season="April–June", clutch_size="3–5 eggs",
         conservation_status="Least Concern",
         description="One of the most colorful pheasants, the state bird of Uttarakhand and Himachal Pradesh.",
         interesting_facts=["Males have 9 different iridescent colors","State bird of Uttarakhand","Forages by digging with its bill"],
         tags=["State Bird","Himalayan","Colorful","Rare"]),

    dict(name="Sarus Crane", scientific_name="Antigone antigone", family="Gruidae",
         type="Wader", region="North India", habitat="Wetlands, agricultural fields",
         diet="Roots, tubers, insects, fish", iucn_status="VU",
         avg_length_cm=176.0, avg_weight_kg=8.4, wingspan_cm=240.0, lifespan_years=40,
         breeding_season="July–October", clutch_size="2 eggs",
         conservation_status="Vulnerable",
         description="The world's tallest flying bird, considered sacred and mates for life.",
         interesting_facts=["Tallest flying bird in the world","Mates for life (50+ years)","Symbol of love and fidelity in India"],
         tags=["Tallest","Sacred","Vulnerable","Migratory"]),

    dict(name="Indian Eagle-Owl", scientific_name="Bubo bengalensis", family="Strigidae",
         type="Owl", region="Pan-India", habitat="Rocky scrubland, forest edges",
         diet="Rodents, hares, birds, reptiles", iucn_status="LC",
         avg_length_cm=56.0, avg_weight_kg=1.4, wingspan_cm=130.0, lifespan_years=20,
         breeding_season="October–March", clutch_size="2–4 eggs",
         conservation_status="Least Concern",
         description="A large owl with prominent ear tufts, found throughout the Indian subcontinent.",
         interesting_facts=["Can rotate head 270 degrees","Silent flight due to specialized feathers","Powerful predator of rodents"],
         tags=["Nocturnal","Forest","Raptor"]),

    dict(name="Greater Flamingo", scientific_name="Phoenicopterus roseus", family="Phoenicopteridae",
         type="Wader", region="West India", habitat="Saline lakes, coastal mudflats",
         diet="Algae, crustaceans, molluscs", iucn_status="LC",
         avg_length_cm=120.0, avg_weight_kg=2.8, wingspan_cm=165.0, lifespan_years=35,
         breeding_season="January–March", clutch_size="1 egg",
         conservation_status="Least Concern",
         description="The largest flamingo species, gathering in spectacular flocks at the Rann of Kutch.",
         interesting_facts=["Pink color from carotenoids in food","Feeds with head upside down","Can fly 500 km in one night"],
         tags=["Migratory","Pink","Wetland","Spectacular"]),

    dict(name="Spotted Owlet", scientific_name="Athene brama", family="Strigidae",
         type="Owl", region="Pan-India", habitat="Open woodland, gardens, urban areas",
         diet="Insects, small rodents, lizards", iucn_status="LC",
         avg_length_cm=21.0, avg_weight_kg=0.11, lifespan_years=10,
         breeding_season="November–April", clutch_size="3–5 eggs",
         conservation_status="Least Concern",
         description="A small, common owl with white spots, often seen in pairs near human settlements.",
         interesting_facts=["Most common owl in India","Active at dusk and dawn","Nests in tree hollows and building crevices"],
         tags=["Common","Nocturnal","Urban"]),

    dict(name="Indian Hornbill", scientific_name="Buceros bicornis", family="Bucerotidae",
         type="Songbird", region="Northeast India", habitat="Tropical forests",
         diet="Fruits, small animals, insects", iucn_status="VU",
         avg_length_cm=120.0, avg_weight_kg=3.5, wingspan_cm=150.0, lifespan_years=50,
         breeding_season="January–April", clutch_size="1–2 eggs",
         conservation_status="Vulnerable",
         description="The largest hornbill in India, with a distinctive casque and loud calls.",
         interesting_facts=["Male seals female in tree hollow during nesting","Lived up to 50 years","State bird of Kerala and Arunachal Pradesh"],
         tags=["Forest","Large","Vulnerable","Rare"]),

    dict(name="Common Myna", scientific_name="Acridotheres tristis", family="Sturnidae",
         type="Songbird", region="Pan-India", habitat="Open woodland, urban areas, farmland",
         diet="Insects, fruits, seeds, scraps", iucn_status="LC",
         avg_length_cm=25.0, avg_weight_kg=0.12, lifespan_years=12,
         breeding_season="April–September", clutch_size="4–6 eggs",
         conservation_status="Least Concern",
         description="An adaptable, intelligent bird known for its bold behavior and varied vocalizations.",
         interesting_facts=["One of 100 world's worst invasive species","Can mimic other birds","Monogamous — pairs for life"],
         tags=["Common","Urban","Intelligent","Invasive"]),

    dict(name="Purple Sunbird", scientific_name="Cinnyris asiaticus", family="Nectariniidae",
         type="Songbird", region="Pan-India", habitat="Gardens, open woodland, scrubland",
         diet="Nectar, insects, spiders", iucn_status="LC",
         avg_length_cm=10.0, avg_weight_kg=0.008, lifespan_years=8,
         breeding_season="February–May", clutch_size="2–3 eggs",
         conservation_status="Least Concern",
         description="A tiny, iridescent bird that hovers like a hummingbird while feeding on nectar.",
         interesting_facts=["Males are brilliantly iridescent purple","Important pollinator","Can hover in place while feeding"],
         tags=["Tiny","Colorful","Pollinator","Garden"]),

    dict(name="Indian Roller", scientific_name="Coracias benghalensis", family="Coraciidae",
         type="Songbird", region="Pan-India", habitat="Open grassland, light forest, cultivation",
         diet="Insects, lizards, small rodents", iucn_status="LC",
         avg_length_cm=33.0, avg_weight_kg=0.16, wingspan_cm=70.0, lifespan_years=8,
         breeding_season="March–June", clutch_size="3–4 eggs",
         conservation_status="Least Concern",
         description="A brilliant blue bird that performs acrobatic rolling displays during courtship.",
         interesting_facts=["State bird of 3 Indian states","Named for rolling aerial displays","Released on Dussehra festival"],
         tags=["Colorful","State Bird","Common","Acrobatic"]),

    dict(name="Black Kite", scientific_name="Milvus migrans", family="Accipitridae",
         type="Raptor", region="Pan-India", habitat="Urban areas, forests, wetlands",
         diet="Carrion, fish, small mammals, refuse", iucn_status="LC",
         avg_length_cm=56.0, avg_weight_kg=0.82, wingspan_cm=150.0, lifespan_years=25,
         breeding_season="December–May", clutch_size="2–3 eggs",
         conservation_status="Least Concern",
         description="One of the most abundant raptors in Asia, thriving in cities and towns.",
         interesting_facts=["Most common raptor in the world","Scavenges in cities alongside humans","Forked tail is distinctive in flight"],
         tags=["Common","Urban","Raptor","Scavenger"]),

    dict(name="White Ibis", scientific_name="Threskiornis melanocephalus", family="Threskiornithidae",
         type="Wader", region="Pan-India", habitat="Wetlands, paddy fields, coastal areas",
         diet="Fish, frogs, crustaceans", iucn_status="NT",
         avg_length_cm=75.0, avg_weight_kg=1.5, wingspan_cm=116.0, lifespan_years=20,
         breeding_season="July–October", clutch_size="2–3 eggs",
         conservation_status="Near Threatened",
         description="A large white wading bird with a black naked head and long decurved bill.",
         interesting_facts=["Colonies nest in mixed-species heronries","Uses bill to probe mudflats for food","Declining due to wetland loss"],
         tags=["Wetland","Near Threatened","Colonial","Wader"]),

    dict(name="Painted Stork", scientific_name="Mycteria leucocephala", family="Ciconiidae",
         type="Wader", region="Pan-India", habitat="Freshwater wetlands, marshes, paddy fields",
         diet="Fish, frogs, crustaceans", iucn_status="NT",
         avg_length_cm=95.0, avg_weight_kg=3.0, wingspan_cm=155.0, lifespan_years=28,
         breeding_season="July–November", clutch_size="3–5 eggs",
         conservation_status="Near Threatened",
         description="A large, colorful stork with distinctive pink tertial feathers and yellow-orange bill.",
         interesting_facts=["Nests colonially in trees","Feeds by touch in muddy water","Huge flocks at Bharatpur"],
         tags=["Colorful","Wetland","Colonial","Near Threatened"]),

    dict(name="Indian Pitta", scientific_name="Pitta brachyura", family="Pittidae",
         type="Songbird", region="Pan-India", habitat="Dense forest undergrowth",
         diet="Insects, earthworms, snails", iucn_status="LC",
         avg_length_cm=19.0, avg_weight_kg=0.06, lifespan_years=8,
         breeding_season="May–August", clutch_size="4–5 eggs",
         conservation_status="Least Concern",
         description="A jewel-like bird with nine colors, known as the 'nine-colored bird' in India.",
         interesting_facts=["Called the nine-colored bird","Migratory — summers in Himalayas","More often heard than seen"],
         tags=["Colorful","Migratory","Rare","Forest"]),

    dict(name="Great Hornbill", scientific_name="Buceros bicornis", family="Bucerotidae",
         type="Songbird", region="South India", habitat="Old-growth tropical forests",
         diet="Figs, small animals", iucn_status="VU",
         avg_length_cm=100.0, avg_weight_kg=3.0, wingspan_cm=150.0, lifespan_years=50,
         breeding_season="January–May", clutch_size="1–2 eggs",
         conservation_status="Vulnerable",
         description="A magnificent forest bird with a large casque, keystone species of its habitat.",
         interesting_facts=["Casque used to amplify calls","Seed disperser for 80+ tree species","Lives up to 50 years"],
         tags=["Large","Rare","Forest","Vulnerable"]),
]


def seed():
    # Create all tables
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # ── Admin user ────────────────────────────────────────────────────────
        if not db.query(User).filter(User.email == settings.ADMIN_EMAIL).first():
            admin = User(
                name=settings.ADMIN_NAME,
                email=settings.ADMIN_EMAIL,
                hashed_pw=hash_password(settings.ADMIN_PASSWORD),
                role=UserRole.admin,
            )
            db.add(admin)
            print(f"✅ Admin user created: {settings.ADMIN_EMAIL}")
        else:
            print(f"⏭  Admin already exists: {settings.ADMIN_EMAIL}")

        # ── Birds ─────────────────────────────────────────────────────────────
        added = 0
        for b in BIRDS:
            if not db.query(Bird).filter(Bird.name == b["name"]).first():
                db.add(Bird(**b))
                added += 1

        db.commit()
        print(f"✅ {added} bird(s) added ({len(BIRDS) - added} already existed)")
        print("\n🐦 Database seeded successfully!")

    finally:
        db.close()


if __name__ == "__main__":
    seed()
