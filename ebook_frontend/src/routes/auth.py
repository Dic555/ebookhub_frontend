from flask import Blueprint, request, jsonify, session
from src.models.admin import Admin, db

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/login', methods=['POST'])
def login():
    """Connexion administrateur"""
    try:
        data = request.get_json()
        username = data.get('username')
        password = data.get('password')

        if not username or not password:
            return jsonify({'error': 'Nom d\'utilisateur et mot de passe requis'}), 400

        admin = Admin.query.filter_by(username=username).first()
        
        if admin and admin.check_password(password):
            session['admin_id'] = admin.id
            session['admin_username'] = admin.username
            return jsonify({
                'message': 'Connexion réussie',
                'admin': admin.to_dict()
            }), 200
        else:
            return jsonify({'error': 'Identifiants invalides'}), 401

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/logout', methods=['POST'])
def logout():
    """Déconnexion administrateur"""
    session.clear()
    return jsonify({'message': 'Déconnexion réussie'}), 200

@auth_bp.route('/check-session', methods=['GET'])
def check_session():
    """Vérifier si l'administrateur est connecté"""
    if 'admin_id' in session:
        admin = Admin.query.get(session['admin_id'])
        if admin:
            return jsonify({
                'authenticated': True,
                'admin': admin.to_dict()
            }), 200
    
    return jsonify({'authenticated': False}), 200

@auth_bp.route('/create-admin', methods=['POST'])
def create_admin():
    """Créer un compte administrateur (pour l'initialisation)"""
    try:
        data = request.get_json()
        username = data.get('username')
        password = data.get('password')

        if not username or not password:
            return jsonify({'error': 'Nom d\'utilisateur et mot de passe requis'}), 400

        # Vérifier si un admin existe déjà
        existing_admin = Admin.query.filter_by(username=username).first()
        if existing_admin:
            return jsonify({'error': 'Un administrateur avec ce nom existe déjà'}), 409

        # Créer le nouvel admin
        admin = Admin(username=username)
        admin.set_password(password)
        
        db.session.add(admin)
        db.session.commit()

        return jsonify({
            'message': 'Administrateur créé avec succès',
            'admin': admin.to_dict()
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

def require_auth(f):
    """Décorateur pour vérifier l'authentification"""
    from functools import wraps
    
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'admin_id' not in session:
            return jsonify({'error': 'Authentification requise'}), 401
        return f(*args, **kwargs)
    return decorated_function

