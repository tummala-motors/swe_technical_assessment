from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from django.db.models import Q
from .models import Vehicle
from .serializers import VehicleListSerializer, VehicleDetailSerializer, VehicleCreateSerializer


class GetVehiclesInfoTableView(APIView):
    """
    GET /getVehiclesInfoTable
    Returns list of vehicles with only VIN and vehicle_id.
    Supports filtering by query parameters and pagination.
    """
    def get(self, request):
        queryset = Vehicle.objects.all()
        
        # Apply filters
        vin = request.query_params.get('vin', None)
        vehicle_id = request.query_params.get('vehicle_id', None)
        make = request.query_params.get('make', None)
        model = request.query_params.get('model', None)
        year = request.query_params.get('year', None)
        
        if vin:
            queryset = queryset.filter(vin__icontains=vin)
        if vehicle_id:
            queryset = queryset.filter(vehicle_id=vehicle_id)
        if make:
            queryset = queryset.filter(make__iexact=make)
        if model:
            queryset = queryset.filter(model__iexact=model)
        if year:
            queryset = queryset.filter(year=year)
        
        # Get total count before pagination
        total_count = queryset.count()
        
        # Apply pagination
        page = int(request.query_params.get('page', 1))
        page_size = int(request.query_params.get('page_size', 25))
        
        # Validate page_size (only allow 10, 25, 50, 100)
        allowed_page_sizes = [10, 25, 50, 100]
        if page_size not in allowed_page_sizes:
            page_size = 25
        
        # Calculate offset
        offset = (page - 1) * page_size
        
        # Apply pagination to queryset
        paginated_queryset = queryset[offset:offset + page_size]
        
        serializer = VehicleListSerializer(paginated_queryset, many=True)
        
        # Return paginated response with metadata
        return Response({
            'results': serializer.data,
            'count': total_count,
            'page': page,
            'page_size': page_size,
            'total_pages': (total_count + page_size - 1) // page_size if total_count > 0 else 0
        }, status=status.HTTP_200_OK)


class GetVehicleInfoView(APIView):
    """
    GET /getVehicleInfo/<vehicle_id>
    Returns complete vehicle information by vehicle_id.
    """
    def get(self, request, vehicle_id):
        vehicle = get_object_or_404(Vehicle, vehicle_id=vehicle_id)
        serializer = VehicleDetailSerializer(vehicle)
        return Response(serializer.data, status=status.HTTP_200_OK)


class UploadVehicleInfoView(APIView):
    """
    POST /uploadVehicleInfo
    Creates a new vehicle entry.
    """
    def post(self, request):
        serializer = VehicleCreateSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class GetFilterOptionsView(APIView):
    """
    GET /getFilterOptions
    Returns distinct values for make, model, and year for filtering.
    """
    def get(self, request):
        makes = Vehicle.objects.values_list('make', flat=True).distinct().order_by('make')
        models = Vehicle.objects.values_list('model', flat=True).distinct().order_by('model')
        years = Vehicle.objects.values_list('year', flat=True).distinct().order_by('-year')
        
        return Response({
            'makes': list(makes),
            'models': list(models),
            'years': list(years)
        }, status=status.HTTP_200_OK)
