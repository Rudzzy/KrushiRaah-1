"""Image upload route — uploads to Cloudinary and returns the public URL."""

import os

import cloudinary
import cloudinary.uploader
from fastapi import APIRouter, File, HTTPException, UploadFile

router = APIRouter()

# Configure Cloudinary from env vars (loaded in main.py via dotenv)
cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME", ""),
    api_key=os.getenv("CLOUDINARY_API_KEY", ""),
    api_secret=os.getenv("CLOUDINARY_API_SECRET", ""),
)


@router.post("/image")
async def upload_image(file: UploadFile = File(...)):
    """Upload an image to Cloudinary and return its public URL."""
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Only image files are allowed")

    try:
        contents = await file.read()
        response = cloudinary.uploader.upload(
            contents,
            folder="consultation-images",
            resource_type="image",
        )
        image_url = response.get("secure_url")
        if not image_url:
            raise HTTPException(status_code=500, detail="Upload succeeded but no URL returned")

        return {"image_url": image_url}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image upload failed: {str(e)}")
