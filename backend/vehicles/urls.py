from django.urls import path
from .views import GetVehiclesInfoTableView, GetVehicleInfoView, UploadVehicleInfoView, GetFilterOptionsView

app_name = 'vehicles'

urlpatterns = [
    path('getVehiclesInfoTable', GetVehiclesInfoTableView.as_view(), name='get-vehicles-info-table'),
    path('getVehicleInfo/<uuid:vehicle_id>', GetVehicleInfoView.as_view(), name='get-vehicle-info'),
    path('uploadVehicleInfo', UploadVehicleInfoView.as_view(), name='upload-vehicle-info'),
    path('getFilterOptions', GetFilterOptionsView.as_view(), name='get-filter-options'),
]
