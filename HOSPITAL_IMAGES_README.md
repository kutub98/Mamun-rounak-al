# Hospital Image Upload System

This system allows hospitals to upload and manage multiple images including logos and gallery images for creating sliders and banners.

## Features

- **Logo Upload**: Single logo image per hospital
- **Gallery Images**: Multiple gallery images for sliders/banners
- **File Validation**: Supports JPEG, PNG, WebP formats (max 5MB each)
- **Image Management**: Upload, delete, and update image metadata
- **Responsive Slider**: Display images in a beautiful slider format

## API Endpoints

### Upload Images

```
POST /api/hospitals/upload
```

**Form Data:**

- `files`: Image files (multiple for gallery, single for logo)
- `hospitalId`: Hospital ID
- `imageType`: 'logo' or 'gallery'
- `alt`: Alt text for accessibility (optional)
- `caption`: Image caption (optional)

**Response:**

```json
{
  "success": true,
  "data": {
    "hospitalId": "hospital_id",
    "imageType": "gallery",
    "uploadedFiles": [
      {
        "url": "/uploads/hospitals/filename.jpg",
        "alt": "Image description",
        "caption": "Image caption",
        "uploaded_at": "2024-01-01T00:00:00.000Z"
      }
    ],
    "totalGalleryImages": 5
  },
  "message": "Gallery images uploaded successfully"
}
```

### Get Hospital Images

```
GET /api/hospitals/upload?hospitalId=HOSPITAL_ID
```

**Response:**

```json
{
  "success": true,
  "data": {
    "hospitalId": "hospital_id",
    "images": {
      "logo": "/uploads/hospitals/logo.jpg",
      "gallery": [
        {
          "url": "/uploads/hospitals/image1.jpg",
          "alt": "Image description",
          "caption": "Image caption",
          "uploaded_at": "2024-01-01T00:00:00.000Z"
        }
      ]
    }
  }
}
```

### Delete Images

```
DELETE /api/hospitals/images?hospitalId=HOSPITAL_ID&imageType=logo
DELETE /api/hospitals/images?hospitalId=HOSPITAL_ID&imageType=gallery&imageIndex=0
```

### Update Image Metadata

```
PUT /api/hospitals/images
```

**Body:**

```json
{
  "hospitalId": "hospital_id",
  "imageType": "gallery",
  "imageIndex": 0,
  "alt": "New alt text",
  "caption": "New caption"
}
```

## Database Schema

The hospital model now includes an `images` field:

```javascript
images: {
  logo: {
    type: String, // URL or file path
    default: null,
  },
  gallery: [
    {
      url: {
        type: String,
        required: true,
      },
      alt: {
        type: String,
        default: "",
      },
      caption: {
        type: String,
        default: "",
      },
      uploaded_at: {
        type: Date,
        default: Date.now,
      },
    },
  ],
}
```

## Components

### HospitalImageUpload

Upload component for managing hospital images.

**Props:**

- `hospitalId`: Hospital ID
- `onUploadSuccess`: Callback function when upload succeeds

### HospitalImageSlider

Display component for showing hospital images in a slider format.

**Props:**

- `hospital`: Hospital object with images
- `onDeleteImage`: Callback function for deleting images
- `onUploadClick`: Callback function for upload button click

## Usage Example

```javascript
import HospitalImageUpload from "@/components/HospitalImageUpload";
import HospitalImageSlider from "@/components/HospitalImageSlider";

function HospitalPage({ hospital }) {
  const handleUploadSuccess = (data) => {
    console.log("Upload successful:", data);
    // Refresh hospital data
  };

  const handleDeleteImage = (imageType, imageIndex) => {
    // Delete image logic
  };

  return (
    <div>
      <HospitalImageSlider
        hospital={hospital}
        onDeleteImage={handleDeleteImage}
        onUploadClick={() => setShowUpload(true)}
      />

      {showUpload && (
        <HospitalImageUpload
          hospitalId={hospital._id}
          onUploadSuccess={handleUploadSuccess}
        />
      )}
    </div>
  );
}
```

## File Storage

- Images are stored in `public/uploads/hospitals/`
- Filenames are generated with timestamp and random string for uniqueness
- Files are automatically deleted when images are removed from the database
- The uploads directory is ignored by git

## Security Features

- File type validation (only images allowed)
- File size limits (5MB max)
- Unique filename generation to prevent conflicts
- Automatic file cleanup on deletion

## Installation

The system uses `formidable` for file upload handling. Make sure it's installed:

```bash
npm install formidable
```

## File Structure

```
lib/
  upload.js                 # Upload utilities and validation
app/api/hospitals/
  upload/route.js          # Upload endpoint
  images/route.js          # Image management endpoint
components/
  HospitalImageUpload.js   # Upload component
  HospitalImageSlider.js   # Slider display component
public/uploads/hospitals/  # File storage directory
```

## Notes

- Images are optional - hospitals can exist without any images
- Logo replaces existing logo when uploaded
- Gallery images are added to the existing gallery
- All image operations include proper error handling
- The system is designed to be responsive and accessible
