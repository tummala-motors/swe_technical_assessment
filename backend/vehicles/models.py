from django.db import models
import uuid


class Vehicle(models.Model):
    """
    Vehicle inventory model for dealership management.
    Stores comprehensive vehicle information including specifications, pricing, and media.
    """
    vehicle_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    dealer_name = models.CharField(max_length=255)
    vin = models.CharField(max_length=50, unique=True)
    year = models.IntegerField()
    make = models.CharField(max_length=100)
    model = models.CharField(max_length=200)
    trim = models.CharField(max_length=255, blank=True, null=True)
    price = models.IntegerField()
    mileage = models.IntegerField(blank=True, null=True)
    condition = models.CharField(max_length=50, blank=True, null=True)
    stock_number = models.CharField(max_length=50)
    exterior_color = models.CharField(max_length=100)
    interior_color = models.CharField(max_length=100)
    transmission = models.CharField(max_length=100, blank=True, null=True)
    photo_urls = models.TextField(help_text="Comma-separated list of photo URLs")
    web_ad_description = models.TextField()
    vdp = models.URLField(max_length=500, blank=True, null=True)
    fuel_type = models.CharField(max_length=50, blank=True, null=True)
    equipments = models.TextField(help_text="Comma-separated list of equipment/features", blank=True, null=True)
    i1 = models.URLField(max_length=500, blank=True, null=True)
    i2 = models.URLField(max_length=500, blank=True, null=True)
    i3 = models.URLField(max_length=500, blank=True, null=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        db_table = 'vehicles'
    
    def __str__(self):
        return f"{self.year} {self.make} {self.model} - {self.vin}"

