from app import create_app

# Uygulamayı fabrikadan (factory) oluştur
app = create_app()

if __name__ == '__main__':
    app.run(debug=True)