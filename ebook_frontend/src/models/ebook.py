from src.models.user import db
from datetime import datetime
import os

class Ebook(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    filename = db.Column(db.String(255), nullable=False)
    file_format = db.Column(db.String(10), nullable=False)  # PDF ou ePub
    cover_image = db.Column(db.String(255), nullable=True)  # Nom du fichier image de couverture
    file_size = db.Column(db.Integer, nullable=True)  # Taille en bytes
    upload_date = db.Column(db.DateTime, default=datetime.utcnow)
    download_count = db.Column(db.Integer, default=0)

    def __repr__(self):
        return f'<Ebook {self.title}>'

    def get_file_path(self):
        """Retourne le chemin complet vers le fichier"""
        return os.path.join('uploads', 'ebooks', self.filename)

    def get_cover_path(self):
        """Retourne le chemin complet vers l'image de couverture"""
        if self.cover_image:
            return os.path.join('uploads', 'covers', self.cover_image)
        return None

    def increment_download(self):
        """Incrémente le compteur de téléchargements"""
        self.download_count += 1

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'filename': self.filename,
            'file_format': self.file_format,
            'cover_image': self.cover_image,
            'file_size': self.file_size,
            'upload_date': self.upload_date.isoformat(),
            'download_count': self.download_count
        }

