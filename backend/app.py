import os
import uuid
from flask import Flask, jsonify, request
from flask_cors import CORS
from supabase import create_client, Client
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

# Initialize Supabase client
supabase_url = os.getenv("SUPABASE_URL")
supabase_key = os.getenv("SUPABASE_KEY")

if not supabase_url or not supabase_key:
    raise ValueError("Missing SUPABASE_URL or SUPABASE_KEY environment variables")

supabase: Client = create_client(supabase_url, supabase_key)

# Bucket name for vehicle images
BUCKET_NAME = "vehicle_images"


@app.route("/api/vehicles", methods=["GET"])
def get_all_vehicles():
    """
    Get all vehicles from the database
    Returns: JSON array of all vehicles with their details
    """
    try:
        print("📡 Fetching vehicles from Supabase...")
        response = supabase.table("vehicles").select("*").execute()
        print(f"✅ Got {len(response.data)} vehicles")
        return jsonify(response.data), 200
    except Exception as e:
        import traceback
        print(f"❌ Error fetching vehicles: {str(e)}")
        print(traceback.format_exc())
        return jsonify({"error": str(e), "traceback": traceback.format_exc()}), 500


@app.route("/api/vehicles", methods=["POST"])
def add_vehicle():
    """
    Add a new vehicle to the database
    Required fields: VIN, Make, Model, WebAdDescription, PhotoURLs
    """
    try:
        data = request.get_json()
        
        # Debug: Log received data
        print(f"📥 Received data: {data}")
        print(f"💰 Price received: {data.get('Price')} (type: {type(data.get('Price'))})")
        
        # Validate required fields
        required_fields = ["VIN", "Make", "Model", "WebAdDescription", "PhotoURLs"]
        missing_fields = [field for field in required_fields if not data.get(field)]
        
        if missing_fields:
            return jsonify({
                "error": f"Missing required fields: {', '.join(missing_fields)}"
            }), 400
        
        # Prepare vehicle data
        vehicle_data = {
            "VIN": data.get("VIN"),
            "Make": data.get("Make"),
            "Model": data.get("Model"),
            "WebAdDescription": data.get("WebAdDescription"),
            "PhotoURLs": data.get("PhotoURLs"),
            "Year": data.get("Year"),
            "Price": data.get("Price"),
            "Mileage": data.get("Mileage"),
            "Exterior Color": data.get("Exterior Color"),
            "Interior Color": data.get("Interior Color"),
            "Transmission": data.get("Transmission"),
            "Fuel Type": data.get("Fuel Type"),
            "Trim": data.get("Trim"),
            "Condition": data.get("Condition"),
            "Equipments": data.get("Equipments"),
            "DealerName": data.get("DealerName", "Tummala Motors, LLC"),
            "i1": data.get("i1"),
        }
        
        # Remove None values to let database use defaults
        vehicle_data = {k: v for k, v in vehicle_data.items() if v is not None}
        
        print(f"📝 Inserting vehicle data: {vehicle_data}")
        response = supabase.table("vehicles").insert(vehicle_data).execute()
        print(f"✅ Vehicle inserted successfully: {response.data}")
        
        return jsonify(response.data[0] if response.data else {}), 201
        
    except Exception as e:
        import traceback
        print(f"❌ Error adding vehicle: {str(e)}")
        print(traceback.format_exc())
        return jsonify({"error": str(e), "details": traceback.format_exc()}), 500


@app.route("/api/upload-image", methods=["POST"])
def upload_image():
    """
    Upload an image to Supabase storage bucket
    Expects: multipart/form-data with 'file' field
    Returns: JSON with public URL of uploaded image
    """
    try:
        if 'file' not in request.files:
            return jsonify({"error": "No file provided"}), 400
        
        file = request.files['file']
        
        if file.filename == '':
            return jsonify({"error": "No file selected"}), 400
        
        # Validate file type
        allowed_extensions = {'png', 'jpg', 'jpeg', 'gif', 'webp'}
        file_ext = file.filename.rsplit('.', 1)[-1].lower() if '.' in file.filename else ''
        
        if file_ext not in allowed_extensions:
            return jsonify({"error": f"Invalid file type. Allowed: {', '.join(allowed_extensions)}"}), 400
        
        # Generate unique filename
        unique_filename = f"{uuid.uuid4()}.{file_ext}"
        
        # Read file content
        file_content = file.read()
        
        # Upload to Supabase storage
        response = supabase.storage.from_(BUCKET_NAME).upload(
            path=unique_filename,
            file=file_content,
            file_options={"content-type": file.content_type}
        )
        
        # Get public URL
        public_url = supabase.storage.from_(BUCKET_NAME).get_public_url(unique_filename)
        
        return jsonify({
            "success": True,
            "url": public_url,
            "filename": unique_filename
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/upload-images", methods=["POST"])
def upload_multiple_images():
    """
    Upload multiple images to Supabase storage bucket
    Expects: multipart/form-data with 'files' field (multiple files)
    Returns: JSON with array of public URLs
    """
    try:
        if 'files' not in request.files:
            return jsonify({"error": "No files provided"}), 400
        
        files = request.files.getlist('files')
        
        if not files or all(f.filename == '' for f in files):
            return jsonify({"error": "No files selected"}), 400
        
        allowed_extensions = {'png', 'jpg', 'jpeg', 'gif', 'webp'}
        uploaded_urls = []
        errors = []
        
        for file in files:
            if file.filename == '':
                continue
                
            file_ext = file.filename.rsplit('.', 1)[-1].lower() if '.' in file.filename else ''
            
            if file_ext not in allowed_extensions:
                errors.append(f"Skipped {file.filename}: invalid file type")
                continue
            
            try:
                # Generate unique filename
                unique_filename = f"{uuid.uuid4()}.{file_ext}"
                
                # Read file content
                file_content = file.read()
                
                # Upload to Supabase storage
                supabase.storage.from_(BUCKET_NAME).upload(
                    path=unique_filename,
                    file=file_content,
                    file_options={"content-type": file.content_type}
                )
                
                # Get public URL
                public_url = supabase.storage.from_(BUCKET_NAME).get_public_url(unique_filename)
                uploaded_urls.append(public_url)
                
            except Exception as e:
                errors.append(f"Failed to upload {file.filename}: {str(e)}")
        
        return jsonify({
            "success": True,
            "urls": uploaded_urls,
            "count": len(uploaded_urls),
            "errors": errors if errors else None
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/health", methods=["GET"])
def health_check():
    """Health check endpoint"""
    return jsonify({"status": "healthy"}), 200


if __name__ == "__main__":
    app.run(debug=True, port=5000)
