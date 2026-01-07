from rest_framework import serializers
from .models import Vehicle


class VehicleListSerializer(serializers.ModelSerializer):
    """Serializer for vehicle list endpoint - returns only VIN and vehicle_id"""
    class Meta:
        model = Vehicle
        fields = ['vehicle_id', 'vin']


class VehicleDetailSerializer(serializers.ModelSerializer):
    """Serializer for vehicle detail endpoint - returns all fields"""
    class Meta:
        model = Vehicle
        fields = '__all__'
        read_only_fields = ['vehicle_id', 'created_at', 'updated_at']


class VehicleCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating a new vehicle"""
    class Meta:
        model = Vehicle
        fields = '__all__'
        read_only_fields = ['vehicle_id', 'created_at', 'updated_at']
