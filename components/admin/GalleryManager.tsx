
import React, { useState, useRef } from 'react';
import { useTeamData } from '../../context/TeamDataContext';
import { X, UploadCloud } from 'lucide-react';
import ConfirmationModal from '../shared/ConfirmationModal';
import { fileToBase64 } from '../../utils';

const GalleryManager: React.FC = () => {
    const { gallery, addGalleryImage, deleteGalleryImage } = useTeamData();
    const [imageUrl, setImageUrl] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [imageToDelete, setImageToDelete] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFile = async (file: File) => {
        if (file && file.type.startsWith('image/')) {
            try {
                const base64 = await fileToBase64(file);
                addGalleryImage(base64);
            } catch (error) {
                console.error("Error converting file to Base64:", error);
                alert("Failed to read image file.");
            }
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    };

    const handleDragEvents = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = (e: React.DragEvent) => {
        handleDragEvents(e);
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleUrlSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (imageUrl) {
            try {
                new URL(imageUrl);
                addGalleryImage(imageUrl);
                setImageUrl('');
            } catch (_) {
                alert('Please enter a valid URL.');
            }
        }
    };

    const openDeleteModal = (url: string) => {
        setImageToDelete(url);
        setIsModalOpen(true);
    }

    const confirmDelete = () => {
        if (imageToDelete) {
            deleteGalleryImage(imageToDelete);
            setImageToDelete(null);
            setIsModalOpen(false);
        }
    }

    return (
        <>
            <ConfirmationModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onConfirm={confirmDelete}
                title="Delete Image"
                message="Are you sure you want to remove this image from the gallery?"
            />
            <div className="animate-fade-in">
                <h2 className="text-3xl font-bold mb-6 text-emerald-400">Gallery Management</h2>
                <div className="bg-zinc-900 p-8 rounded-lg shadow-lg mb-8">
                    <h3 className="text-xl font-bold mb-4 text-white">Add New Image</h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                        <div className="space-y-4">
                             <form onSubmit={handleUrlSubmit} className="space-y-3">
                                <label htmlFor="image-url-input" className="block text-sm font-medium text-gray-400">Add from URL</label>
                                <input
                                    id="image-url-input"
                                    type="url"
                                    value={imageUrl}
                                    onChange={(e) => setImageUrl(e.target.value)}
                                    placeholder="https://example.com/image.jpg"
                                    className="w-full p-3 bg-zinc-700 rounded-md border border-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
                                />
                                <button
                                    type="submit"
                                    className="w-full py-3 px-6 bg-emerald-600 rounded-md hover:bg-emerald-500 transition-colors font-bold"
                                >
                                    Add from URL
                                </button>
                            </form>
                        </div>
                         <div
                            onDrop={handleDrop}
                            onDragOver={handleDragEvents}
                            onDragEnter={() => setIsDragging(true)}
                            onDragLeave={() => setIsDragging(false)}
                            onClick={() => fileInputRef.current?.click()}
                            className={`relative border-2 border-dashed rounded-lg p-10 text-center transition-colors duration-300 cursor-pointer ${isDragging ? 'border-emerald-500 bg-zinc-800' : 'border-zinc-700'}`}
                        >
                            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" id="gallery-upload" />
                            <div className="flex flex-col items-center">
                                <UploadCloud className="w-12 h-12 text-zinc-500 mb-3" />
                                <span className="font-semibold text-emerald-400">Click to upload</span>
                                <span className="text-gray-400 mt-1 text-sm">or drag and drop an image</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-zinc-900 p-6 rounded-lg shadow-lg">
                    <h3 className="text-xl font-bold mb-4 text-white">Current Gallery</h3>
                    {gallery.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                            {gallery.map((url, index) => (
                                <div key={url.substring(0, 50) + index} className="relative group aspect-square">
                                    <img src={url} alt={`Gallery item ${index + 1}`} className="w-full h-full object-cover rounded-md" />
                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <button
                                            onClick={() => openDeleteModal(url)}
                                            className="bg-red-600/80 text-white rounded-full p-2 hover:bg-red-500"
                                            aria-label="Delete image"
                                        >
                                            <X size={24} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-center text-gray-500 py-8">The gallery is empty. Add an image to get started.</p>
                    )}
                </div>
            </div>
        </>
    );
};

export default GalleryManager;
