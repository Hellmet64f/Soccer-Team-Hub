import React, { useState, useRef } from 'react';
import { useTeamData } from '../../context/TeamDataContext';
import { Trash2, UploadCloud } from 'lucide-react';
import ConfirmationModal from '../shared/ConfirmationModal';
import { fileToBase64 } from '../../utils';

const NewsPublisher: React.FC = () => {
  const { news, addNewsArticle, deleteNewsArticle } = useTeamData();
  const [formData, setFormData] = useState({ title: '', content: '', imageUrl: '' });
  const [isPublished, setIsPublished] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [articleToDelete, setArticleToDelete] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFile = async (file: File) => {
      if (file && file.type.startsWith('image/')) {
          try {
              const base64 = await fileToBase64(file);
              setFormData(prev => ({ ...prev, imageUrl: base64 }));
          } catch (error) {
              console.error("Error converting file to Base64", error);
              alert("Failed to upload image. Please try again.");
          }
      } else {
          alert("Please upload a valid image file.");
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

  const handleDragEnter = (e: React.DragEvent) => {
      handleDragEvents(e);
      setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
      handleDragEvents(e);
      setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
      handleDragEvents(e);
      setIsDragging(false);
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
          handleFile(e.dataTransfer.files[0]);
      }
  };


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.title && formData.content) {
      addNewsArticle({ title: formData.title, content: formData.content, imageUrl: formData.imageUrl });
      setFormData({ title: '', content: '', imageUrl: '' });
      setIsPublished(true);
      setTimeout(() => setIsPublished(false), 3000);
    }
  };
  
  const openDeleteModal = (articleId: number) => {
      setArticleToDelete(articleId);
      setIsModalOpen(true);
  }

  const confirmDelete = () => {
      if(articleToDelete !== null) {
          deleteNewsArticle(articleToDelete);
          setArticleToDelete(null);
          setIsModalOpen(false);
      }
  }

  return (
    <>
      <ConfirmationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={confirmDelete}
        title="Delete News Article"
        message="Are you sure you want to delete this news article?"
      />
      <div className="animate-fade-in">
        <h2 className="text-3xl font-bold mb-6 text-emerald-400">News Management</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-zinc-900 p-8 rounded-lg shadow-lg">
            <h3 className="text-xl font-bold mb-4 text-white">Publish New Article</h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-400 mb-1">Title</label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Enter article title"
                  className="w-full p-3 bg-zinc-700 rounded-md border border-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
                  required
                />
              </div>
              <div>
                <label htmlFor="content" className="block text-sm font-medium text-gray-400 mb-1">Content</label>
                <textarea
                  id="content"
                  name="content"
                  value={formData.content}
                  onChange={handleChange}
                  placeholder="Write your article content here..."
                  className="w-full p-3 bg-zinc-700 rounded-md border border-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition h-48"
                  required
                />
              </div>
              <div
                  onDrop={handleDrop}
                  onDragOver={handleDragEvents}
                  onDragEnter={handleDragEnter}
                  onDragLeave={handleDragLeave}
                  className={`p-4 border-2 border-dashed rounded-lg transition-colors duration-300 ${isDragging ? 'border-emerald-500 bg-zinc-800' : 'border-zinc-700'}`}
              >
                <div className="flex items-center space-x-4">
                  {formData.imageUrl ? 
                    <img src={formData.imageUrl} alt="Article preview" className="w-20 h-20 rounded-md object-cover bg-zinc-700"/> :
                    <div className="w-20 h-20 rounded-md bg-zinc-700 flex items-center justify-center flex-shrink-0">
                        <UploadCloud className="w-8 h-8 text-zinc-500" />
                    </div>
                  }
                  <div className="flex-1 space-y-2">
                      <label className="text-sm font-medium text-gray-400">Article Image (Optional)</label>
                      <input type="text" name="imageUrl" value={formData.imageUrl} onChange={handleChange} placeholder="Paste Image URL" className="w-full p-2 bg-zinc-700 rounded-md border border-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                      <p className="text-center text-xs text-gray-500">OR DRAG & DROP / CLICK TO UPLOAD</p>
                      <button type="button" onClick={() => fileInputRef.current?.click()} className="w-full p-2 bg-zinc-600 text-white rounded-md hover:bg-zinc-500 transition-colors">
                          Upload from Device
                      </button>
                      <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                  </div>
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3 px-4 bg-emerald-600 rounded-md hover:bg-emerald-500 transition-colors font-bold text-lg !mt-8"
              >
                Publish Article
              </button>
            </form>
            {isPublished && (
                <div className="mt-4 p-3 bg-emerald-500/20 text-emerald-300 border border-emerald-500 rounded-md text-center">
                    News article published successfully!
                </div>
            )}
          </div>
          <div className="bg-zinc-900 p-6 rounded-lg shadow-lg max-h-[600px] overflow-y-auto">
              <h3 className="text-xl font-bold mb-4 text-white">Published Articles</h3>
              <ul className="space-y-3">
                  {news.map(article => (
                      <li key={article.id} className="flex items-center justify-between p-3 bg-zinc-800 rounded-md group">
                          <div className="flex items-center gap-3">
                            {article.imageUrl ? <img src={article.imageUrl} alt={article.title} className="w-10 h-10 object-cover rounded" /> : <div className="w-10 h-10 bg-zinc-700 rounded" />}
                            <span className="font-semibold truncate pr-4">{article.title}</span>
                          </div>
                          <button onClick={() => openDeleteModal(article.id)} className="text-gray-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Trash2 size={18} />
                          </button>
                      </li>
                  ))}
              </ul>
          </div>
        </div>
      </div>
    </>
  );
};

export default NewsPublisher;
