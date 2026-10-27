export interface TripImage {
    id: string
    trip_id: string
    url: string
    description: string | null
    uploaded_by: string
    uploader_full_name: string
    uploader_image_url: string | null
    created_at: string
}
 
export interface TripImageList {
    images: TripImage[]
    total: number
    limit: number
}
 
// keep in sync with trip_image_service.py
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024
export const MAX_DESCRIPTION_LENGTH = 300
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]