from flask import Blueprint, request, jsonify, send_file, current_app
from werkzeug.utils import secure_filename
from src.models.ebook import Ebook, db
from src.routes.auth import require_auth
import os
import uuid

ebooks_bp = Blueprint('ebooks', __name__)

ALLOWED_EBOOK_EXTENSIONS = {'pdf', 'epub'}
ALLOWED_IMAGE_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

def allowed_file(filename, allowed_extensions):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in allowed_extensions

def ensure_upload_dirs():
    """Créer les dossiers d'upload s'ils n'existent pas"""
    upload_dir = os.path.join(current_app.root_path, 'uploads')
    ebooks_dir = os.path.join(upload_dir, 'ebooks')
    covers_dir = os.path.join(upload_dir, 'covers')
    
    os.makedirs(ebooks_dir, exist_ok=True)
    os.makedirs(covers_dir, exist_ok=True)
    
    return upload_dir, ebooks_dir, covers_dir

@ebooks_bp.route('/ebooks', methods=['GET'])
def get_ebooks():
    """Récupérer la liste de tous les ebooks"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 12, type=int)
        search = request.args.get('search', '')

        query = Ebook.query
        
        if search:
            query = query.filter(Ebook.title.contains(search))
        
        query = query.order_by(Ebook.upload_date.desc())
        
        pagination = query.paginate(
            page=page, 
            per_page=per_page, 
            error_out=False
        )
        
        ebooks = [ebook.to_dict() for ebook in pagination.items]
        
        return jsonify({
            'ebooks': ebooks,
            'total': pagination.total,
            'pages': pagination.pages,
            'current_page': page,
            'per_page': per_page
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@ebooks_bp.route('/ebooks/<int:ebook_id>/download', methods=['GET'])
def download_ebook(ebook_id):
    """Télécharger un ebook"""
    try:
        ebook = Ebook.query.get_or_404(ebook_id)
        file_path = os.path.join(current_app.root_path, ebook.get_file_path())
        
        if not os.path.exists(file_path):
            return jsonify({'error': 'Fichier non trouvé'}), 404
        
        # Incrémenter le compteur de téléchargements
        ebook.increment_download()
        db.session.commit()
        
        return send_file(
            file_path,
            as_attachment=True,
            download_name=f"{ebook.title}.{ebook.file_format}"
        )

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@ebooks_bp.route('/ebooks/<int:ebook_id>/cover', methods=['GET'])
def get_cover(ebook_id):
    """Récupérer l'image de couverture d'un ebook"""
    try:
        ebook = Ebook.query.get_or_404(ebook_id)
        
        if not ebook.cover_image:
            return jsonify({'error': 'Aucune couverture disponible'}), 404
        
        cover_path = os.path.join(current_app.root_path, ebook.get_cover_path())
        
        if not os.path.exists(cover_path):
            return jsonify({'error': 'Fichier de couverture non trouvé'}), 404
        
        return send_file(cover_path)

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@ebooks_bp.route('/admin/ebooks', methods=['POST'])
@require_auth
def upload_ebook():
    """Upload d'un nouvel ebook (admin seulement)"""
    try:
        upload_dir, ebooks_dir, covers_dir = ensure_upload_dirs()
        
        # Vérifier les fichiers
        if 'ebook_file' not in request.files:
            return jsonify({'error': 'Fichier ebook requis'}), 400
        
        ebook_file = request.files['ebook_file']
        cover_file = request.files.get('cover_file')
        title = request.form.get('title')
        
        if not title:
            return jsonify({'error': 'Titre requis'}), 400
        
        if ebook_file.filename == '':
            return jsonify({'error': 'Aucun fichier sélectionné'}), 400
        
        if not allowed_file(ebook_file.filename, ALLOWED_EBOOK_EXTENSIONS):
            return jsonify({'error': 'Format de fichier non supporté. Utilisez PDF ou ePub'}), 400
        
        # Sauvegarder le fichier ebook
        file_extension = ebook_file.filename.rsplit('.', 1)[1].lower()
        unique_filename = f"{uuid.uuid4()}.{file_extension}"
        ebook_path = os.path.join(ebooks_dir, unique_filename)
        ebook_file.save(ebook_path)
        
        # Sauvegarder l'image de couverture si fournie
        cover_filename = None
        if cover_file and cover_file.filename != '':
            if allowed_file(cover_file.filename, ALLOWED_IMAGE_EXTENSIONS):
                cover_extension = cover_file.filename.rsplit('.', 1)[1].lower()
                cover_filename = f"{uuid.uuid4()}.{cover_extension}"
                cover_path = os.path.join(covers_dir, cover_filename)
                cover_file.save(cover_path)
        
        # Créer l'entrée en base de données
        ebook = Ebook(
            title=title,
            filename=unique_filename,
            file_format=file_extension.upper(),
            cover_image=cover_filename,
            file_size=os.path.getsize(ebook_path)
        )
        
        db.session.add(ebook)
        db.session.commit()
        
        return jsonify({
            'message': 'Ebook uploadé avec succès',
            'ebook': ebook.to_dict()
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@ebooks_bp.route('/admin/ebooks/<int:ebook_id>', methods=['DELETE'])
@require_auth
def delete_ebook(ebook_id):
    """Supprimer un ebook (admin seulement)"""
    try:
        ebook = Ebook.query.get_or_404(ebook_id)
        
        # Supprimer les fichiers physiques
        ebook_path = os.path.join(current_app.root_path, ebook.get_file_path())
        if os.path.exists(ebook_path):
            os.remove(ebook_path)
        
        if ebook.cover_image:
            cover_path = os.path.join(current_app.root_path, ebook.get_cover_path())
            if os.path.exists(cover_path):
                os.remove(cover_path)
        
        # Supprimer l'entrée de la base de données
        db.session.delete(ebook)
        db.session.commit()
        
        return jsonify({'message': 'Ebook supprimé avec succès'}), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@ebooks_bp.route('/admin/ebooks', methods=['GET'])
@require_auth
def get_admin_ebooks():
    """Récupérer la liste des ebooks pour l'admin"""
    try:
        ebooks = Ebook.query.order_by(Ebook.upload_date.desc()).all()
        return jsonify({
            'ebooks': [ebook.to_dict() for ebook in ebooks]
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

