from flask import Flask

def create_app():
    # Flask uygulamasını başlat ve template/static klasörlerini belirt
    app = Flask(__name__, template_folder='templates', static_folder='static')

    # API Rotalarını (Blueprints) kaydet
    from app.api.routes import api_bp
    app.register_blueprint(api_bp)

    return app