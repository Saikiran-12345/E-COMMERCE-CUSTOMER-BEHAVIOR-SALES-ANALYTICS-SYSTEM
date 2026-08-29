import os
import pandas as pd
import numpy as np
import json
import random
from datetime import datetime, timedelta

def generate_large_dataset():
    print("============================================================")
    print("Starting Enterprise-Scale E-Commerce Mock Data Generator")
    print("============================================================")
    
    np.random.seed(101)
    random.seed(101)
    
    os.makedirs('src/data', exist_ok=True)
    
    categories = [
        {"categoryId": "cat-001", "name": "Electronics", "description": "Laptops, phones, keyboards, headphones", "productCount": 0, "sales": 0, "revenue": 0, "status": "ACTIVE"},
        {"categoryId": "cat-002", "name": "Fashion & Apparel", "description": "Clothing, jackets, shirts, footwear", "productCount": 0, "sales": 0, "revenue": 0, "status": "ACTIVE"},
        {"categoryId": "cat-003", "name": "Home & Living", "description": "Office chairs, desks, lamps, kitchenware", "productCount": 0, "sales": 0, "revenue": 0, "status": "ACTIVE"},
        {"categoryId": "cat-004", "name": "Sports & Outdoors", "description": "Tents, backpacks, water bottles, fitness trackers", "productCount": 0, "sales": 0, "revenue": 0, "status": "ACTIVE"},
        {"categoryId": "cat-005", "name": "Beauty & Personal Care", "description": "Skincare, cosmetics, hair products", "productCount": 0, "sales": 0, "revenue": 0, "status": "ACTIVE"}
    ]

    # Generate 150 Products
    products = []
    product_names = {
        "Electronics": ["Ergonomic Mechanical Keyboard", "Ultra-Wide Gaming Monitor", "Wireless Noise-Canceling Headphones", "USB-C Dual Docking Station", "Full HD Webcam with Ring Light", "Bluetooth Portable Speaker", "Qi Wireless Fast Charger", "Vertical Wireless Mouse", "Aluminum Laptop Stand", "Mechanical Numeric Keypad"],
        "Fashion & Apparel": ["Waterproof Hooded Rain Jacket", "Premium Breathable Running Shoes", "Classic Cotton Crewneck T-Shirt", "Slim-Fit Stretch Denim Jeans", "Wool Knit Winter Beanie", "Polarized Sports Sunglasses", "Genuine Leather Belt", "Merino Wool Hiking Socks", "Canvas Travel Duffle Bag", "Casual Canvas Sneakers"],
        "Home & Living": ["Ergonomic Memory Foam Office Chair", "Height-Adjustable Standing Desk", "LED Architect Desk Lamp", "Double-Walled Glass Coffee Mugs", "Non-Stick Ceramic Frying Pan", "Bamboo Bath Towels (Set of 4)", "Stainless Steel Kitchen Scale", "Aromatherapy Essential Oil Diffuser", "Orthopedic Shredded Memory Foam Pillow", "Magnetic Key Holder for Wall"],
        "Sports & Outdoors": ["Smart Fitness Tracker with Heart Monitor", "Stainless Steel Vacuum Insulated Water Bottle", "Waterproof Lightweight Backpack", "Two-Person Camping Dome Tent", "Self-Inflating Sleeping Pad", "Adjustable Trekking Poles (Pair)", "Resistance Band Exercise Set", "Compact First Aid Travel Kit", "Ultra-Lightweight Hammock", "Waterproof Playing Cards"],
        "Beauty & Personal Care": ["Organic Rosewater Facial Toner", "Hydrating Hyaluronic Acid Serum", "Premium Badger Hair Shaving Brush", "All-Natural Charcoal Toothpaste", "Moisturizing Shea Butter Hand Cream", "Argan Oil Hair Mask for Dry Hair", "Sulfate-Free Tea Tree Shampoo", "Reusable Makeup Remover Pads", "Electric Sonic Toothbrush", "Mineral Sunscreen SPF 50"]
    }

    prod_id_counter = 1
    for cat in categories:
        cat_name = cat["name"]
        names = product_names.get(cat_name, ["Generic Item"])
        for base_name in names:
            # Generate variations to reach 150 products total
            for suffix in ["", " Pro", " Lite", " Elite"]:
                prod_id = f"prod-{str(prod_id_counter).zfill(3)}"
                price = round(random.uniform(15.0, 350.0), 2)
                cost = round(price * random.uniform(0.4, 0.65), 2)
                stock = random.randint(10, 180)
                
                products.append({
                    "productId": prod_id,
                    "name": f"{base_name}{suffix}",
                    "category": cat_name,
                    "price": price,
                    "cost": cost,
                    "stock": stock,
                    "status": "ACTIVE",
                    "rating": round(random.uniform(3.8, 5.0), 1),
                    "totalSales": 0,
                    "totalOrders": 0,
                    "createdDate": (datetime.now() - timedelta(days=random.randint(10, 700))).strftime('%Y-%m-%d'),
                    "reorderPoint": random.randint(5, 20)
                })
                prod_id_counter += 1

    # Generate 1,000 Customers
    customers = []
    first_names = ["James", "John", "Robert", "Michael", "William", "David", "Richard", "Joseph", "Thomas", "Charles", "Patricia", "Jennifer", "Linda", "Elizabeth", "Barbara", "Susan", "Jessica", "Sarah", "Karen", "Nancy"]
    last_names = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin"]
    cities = ["New York", "Los Angeles", "Chicago", "Houston", "Phoenix", "Philadelphia", "San Antonio", "San Diego", "Dallas", "San Jose"]
    states = ["NY", "CA", "IL", "TX", "AZ", "PA", "TX", "CA", "TX", "CA"]
    
    for i in range(1, 1001):
        cust_id = f"cust-{str(i).zfill(4)}"
        first = random.choice(first_names)
        last = random.choice(last_names)
        city_idx = random.randint(0, len(cities) - 1)
        reg_days = random.randint(30, 800)
        reg_date = (datetime.now() - timedelta(days=reg_days)).strftime('%Y-%m-%d')
        
        customers.append({
            "customerId": cust_id,
            "name": f"{first} {last}",
            "email": f"{first.lower()}.{last.lower()}{random.randint(1,99)}@example.com",
            "phone": f"+1-{random.randint(200,999)}-555-{random.randint(1000,9999)}",
            "city": cities[city_idx],
            "country": "USA",
            "registrationDate": reg_date,
            "totalOrders": 0,
            "totalSpending": 0.0,
            "averageOrderValue": 0.0,
            "lastPurchaseDate": "",
            "segment": "NEW",
            "status": "ACTIVE"
        })

    # Generate 3,000 Orders (over last 2 years)
    orders = []
    order_id_counter = 1
    start_date = datetime.now() - timedelta(days=730)
    
    for _ in range(3000):
        # Pick random customer
        customer = random.choice(customers)
        # Pick random order date (distributed over 2 years)
        days_offset = random.randint(0, 729)
        order_date = start_date + timedelta(days=days_offset)
        
        # Determine number of items in order (1 to 4)
        num_items = random.choices([1, 2, 3, 4], weights=[60, 25, 10, 5])[0]
        order_items = []
        total_amount = 0.0
        
        # Pick unique products for this order
        selected_prods = random.sample(products, num_items)
        for prod in selected_prods:
            qty = random.choices([1, 2, 3], weights=[80, 15, 5])[0]
            price = prod["price"]
            total_amount += price * qty
            order_items.append({
                "productId": prod["productId"],
                "name": prod["name"],
                "price": price,
                "cost": prod["cost"],
                "quantity": qty
            })
            
            # Update product aggregates
            prod["totalSales"] += qty
            prod["totalOrders"] += 1
            
        total_amount = round(total_amount, 2)
        
        # Update customer aggregates
        customer["totalOrders"] += 1
        customer["totalSpending"] += total_amount
        
        # Track last purchase date
        o_date_str = order_date.strftime('%Y-%m-%d')
        if not customer["lastPurchaseDate"] or o_date_str > customer["lastPurchaseDate"]:
            customer["lastPurchaseDate"] = o_date_str
            
        # Determine status
        order_status = random.choices(["DELIVERED", "SHIPPED", "PROCESSING", "CANCELLED"], weights=[88, 7, 3, 2])[0]
        payment_status = "PAID" if order_status != "CANCELLED" else "FAILED"
        
        orders.append({
            "orderId": f"ord-{str(order_id_counter).zfill(5)}",
            "customerId": customer["customerId"],
            "customerName": customer["name"],
            "orderDate": o_date_str,
            "items": order_items,
            "totalAmount": total_amount,
            "paymentStatus": payment_status,
            "orderStatus": order_status,
            "city": customer["city"],
            "country": "USA"
        })
        order_id_counter += 1

    # Finalize customer average order value and segment classification
    for customer in customers:
        if customer["totalOrders"] > 0:
            customer["averageOrderValue"] = round(customer["totalSpending"] / customer["totalOrders"], 2)
            
            # RFM Classification rules
            days_since = (datetime.now() - datetime.strptime(customer["lastPurchaseDate"], '%Y-%m-%d')).days
            if days_since > 180:
                customer["segment"] = "INACTIVE"
            elif customer["totalSpending"] >= 1500:
                customer["segment"] = "HIGH_VALUE"
            elif customer["totalOrders"] >= 6:
                customer["segment"] = "LOYAL"
            else:
                customer["segment"] = "REGULAR"

    # Save to JSON
    with open('src/data/products.json', 'w') as f:
        json.dump(products, f, indent=2)
    with open('src/data/customers.json', 'w') as f:
        json.dump(customers, f, indent=2)
    with open('src/data/orders.json', 'w') as f:
        json.dump(orders, f, indent=2)
        
    print(f"Generated {len(products)} products, {len(customers)} customers, and {len(orders)} orders.")
    print("Enterprise dataset generation completed successfully!")

if __name__ == '__main__':
    generate_large_dataset()
