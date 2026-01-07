# Generated migration for backfilling vehicles from CSV

import csv
import os
from django.db import migrations
import uuid


def backfill_vehicles(apps, schema_editor):
    """
    Backfill vehicles table with data from CSV file.
    """
    Vehicle = apps.get_model('vehicles', 'Vehicle')
    
    # Path to CSV file relative to the workspace root
    # Get the base directory (backend's parent)
    base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    csv_path = os.path.join(base_dir, '../assets', 'swe_technical_assessment_data.csv')
    
    if not os.path.exists(csv_path):
        print(f"Warning: CSV file not found at {csv_path}")
        return
    
    vehicles_created = 0
    vehicles_skipped = 0
    
    with open(csv_path, 'r', encoding='utf-8') as csvfile:
        reader = csv.DictReader(csvfile)
        
        for row in reader:
            # Skip if VIN is missing (VIN is required and unique)
            if not row.get('VIN') or not row['VIN'].strip():
                vehicles_skipped += 1
                continue
            
            # Check if vehicle with this VIN already exists
            if Vehicle.objects.filter(vin=row['VIN'].strip()).exists():
                vehicles_skipped += 1
                continue
            
            # Parse Vehicle ID - convert string UUID to UUID object
            try:
                vehicle_id = uuid.UUID(row['Vehicle ID'].strip())
            except (ValueError, AttributeError):
                # If Vehicle ID is invalid, generate a new one
                vehicle_id = uuid.uuid4()
            
            # Helper function to convert empty strings to None
            def clean_value(value):
                if value is None or (isinstance(value, str) and value.strip() == ''):
                    return None
                return value.strip() if isinstance(value, str) else value
            
            # Helper function to convert to integer, returning None if empty or invalid
            def to_int(value, default=None):
                if value is None or (isinstance(value, str) and value.strip() == ''):
                    return default
                try:
                    return int(value)
                except (ValueError, TypeError):
                    return default
            
            # Create vehicle instance
            vehicle_data = {
                'vehicle_id': vehicle_id,
                'dealer_name': row.get('DealerName', '').strip(),
                'vin': row['VIN'].strip(),
                'year': to_int(row.get('Year')),
                'make': row.get('Make', '').strip(),
                'model': row.get('Model', '').strip(),
                'trim': clean_value(row.get('Trim')),
                'price': to_int(row.get('Price'), 0),
                'mileage': to_int(row.get('Mileage')),
                'condition': clean_value(row.get('Condition')),
                'stock_number': row.get('Stock Number', '').strip(),
                'exterior_color': row.get('Exterior Color', '').strip(),
                'interior_color': row.get('Interior Color', '').strip(),
                'transmission': clean_value(row.get('Transmission')),
                'photo_urls': clean_value(row.get('PhotoURLs')) or '',
                'web_ad_description': clean_value(row.get('WebAdDescription')) or '',
                'vdp': clean_value(row.get('VDP')),
                'fuel_type': clean_value(row.get('Fuel Type')),
                'equipments': clean_value(row.get('Equipments')),
                'i1': clean_value(row.get('i1')),
                'i2': clean_value(row.get('i2')),
                'i3': clean_value(row.get('i3')),
            }
            
            # Only create if we have required fields
            if vehicle_data['dealer_name'] and vehicle_data['year'] and vehicle_data['make'] and vehicle_data['model']:
                Vehicle.objects.create(**vehicle_data)
                vehicles_created += 1
            else:
                vehicles_skipped += 1
    
    print(f"Backfill complete: {vehicles_created} vehicles created, {vehicles_skipped} skipped")


def reverse_backfill(apps, schema_editor):
    """
    Reverse migration - removes all vehicles that were imported from CSV.
    Since we can't reliably identify which vehicles came from CSV vs manual entry,
    this is a no-op. If needed, you could delete by dealer_name or date range.
    """
    # For safety, we'll leave the data as-is during reverse
    # If you need to delete, uncomment the following:
    # Vehicle = apps.get_model('vehicles', 'Vehicle')
    # Vehicle.objects.filter(dealer_name='Tummala Motors, LLC').delete()
    pass


class Migration(migrations.Migration):

    dependencies = [
        ('vehicles', '0001_initial'),
    ]

    operations = [
        migrations.RunPython(backfill_vehicles, reverse_backfill),
    ]
