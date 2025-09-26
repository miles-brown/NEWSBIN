from flask import Flask, render_template, jsonify, request, redirect, url_for
import json
import os
from datetime import datetime
import uuid

app = Flask(__name__)

# Configuration
app.config['SECRET_KEY'] = 'know-news-net-secret-key-2024'

# Data file paths
ARTICLES_FILE = 'data/articles.json'
BREAKING_NEWS_FILE = 'data/breaking_news.json'
ADS_FILE = 'data/advertisements.json'
WEATHER_FILE = 'data/weather.json'

def load_json_data(filename):
    """Load JSON data from file, return empty list if file doesn't exist"""
    if os.path.exists(filename):
        try:
            with open(filename, 'r') as f:
                return json.load(f)
        except (json.JSONDecodeError, FileNotFoundError):
            return []
    return []

def save_json_data(filename, data):
    """Save data to JSON file"""
    os.makedirs(os.path.dirname(filename), exist_ok=True)
    with open(filename, 'w') as f:
        json.dump(data, f, indent=2)

def get_articles():
    """Get all articles sorted by date"""
    articles = load_json_data(ARTICLES_FILE)
    return sorted(articles, key=lambda x: x.get('date', ''), reverse=True)

def get_breaking_news():
    """Get breaking news items"""
    return load_json_data(BREAKING_NEWS_FILE)

def get_advertisements():
    """Get advertisement data"""
    return load_json_data(ADS_FILE)

def get_weather():
    """Get weather data"""
    weather_data = load_json_data(WEATHER_FILE)
    return weather_data[0] if weather_data else {
        'temperature': '72°F',
        'condition': 'Partly Cloudy',
        'location': 'Global'
    }

@app.route('/')
def home():
    """Homepage with featured articles and breaking news"""
    articles = get_articles()
    breaking_news = get_breaking_news()
    ads = get_advertisements()
    weather = get_weather()
    
    # Get featured articles (first story as hero, next 8 as grid)
    hero_article = articles[0] if articles else None
    featured_articles = articles[1:9] if len(articles) > 1 else []
    
    # Categorize articles for sidebar
    categories = {}
    for article in articles:
        category = article.get('category', 'General')
        if category not in categories:
            categories[category] = []
        categories[category].append(article)
    
    # Get top stories by category
    top_stories = {
        'breaking': [a for a in articles if a.get('breaking', False)][:3],
        'local': [a for a in articles if a.get('category') == 'Local'][:3],
        'international': [a for a in articles if a.get('category') == 'International'][:3],
        'business': [a for a in articles if a.get('category') == 'Business'][:3]
    }
    
    return render_template('index.html', 
                         hero_article=hero_article,
                         featured_articles=featured_articles,
                         breaking_news=breaking_news,
                         categories=categories,
                         top_stories=top_stories,
                         ads=ads,
                         weather=weather)

@app.route('/article/<article_id>')
def article_detail(article_id):
    """Display individual article"""
    articles = get_articles()
    article = next((a for a in articles if a.get('id') == article_id), None)
    
    if not article:
        return "Article not found", 404
    
    # Get related articles from same category
    related_articles = [a for a in articles 
                       if a.get('category') == article.get('category') 
                       and a.get('id') != article_id][:4]
    
    ads = get_advertisements()
    breaking_news = get_breaking_news()
    weather = get_weather()
    
    return render_template('article.html', 
                         article=article,
                         related_articles=related_articles,
                         ads=ads,
                         breaking_news=breaking_news,
                         weather=weather)

@app.route('/category/<category_name>')
def category_articles(category_name):
    """Display articles by category"""
    articles = get_articles()
    category_articles = [a for a in articles if a.get('category', '').lower() == category_name.lower()]
    
    ads = get_advertisements()
    breaking_news = get_breaking_news()
    weather = get_weather()
    
    return render_template('category.html',
                         category_name=category_name.title(),
                         articles=category_articles,
                         ads=ads,
                         breaking_news=breaking_news,
                         weather=weather)

@app.route('/live')
def live():
    """Live streaming page"""
    ads = get_advertisements()
    breaking_news = get_breaking_news()
    weather = get_weather()
    return render_template('live.html', ads=ads, breaking_news=breaking_news, weather=weather)

@app.route('/search')
def search():
    """Search articles"""
    query = request.args.get('q', '').lower()
    articles = get_articles()
    
    if query:
        search_results = []
        for article in articles:
            if (query in article.get('title', '').lower() or 
                query in article.get('content', '').lower() or
                query in article.get('summary', '').lower() or
                query in article.get('tags', []) or
                query in article.get('author', '').lower()):
                search_results.append(article)
    else:
        search_results = []
    
    ads = get_advertisements()
    breaking_news = get_breaking_news()
    weather = get_weather()
    
    return render_template('search.html',
                         query=query,
                         results=search_results,
                         ads=ads,
                         breaking_news=breaking_news,
                         weather=weather)

# API Endpoints
@app.route('/api/breaking-news')
def api_breaking_news():
    """API endpoint for breaking news ticker"""
    return jsonify(get_breaking_news())

@app.route('/api/articles')
def api_articles():
    """API endpoint for articles"""
    category = request.args.get('category')
    limit = request.args.get('limit', type=int)
    
    articles = get_articles()
    
    if category:
        articles = [a for a in articles if a.get('category', '').lower() == category.lower()]
    
    if limit:
        articles = articles[:limit]
    
    return jsonify(articles)

@app.route('/api/weather')
def api_weather():
    """API endpoint for weather data"""
    return jsonify(get_weather())

# Static Pages
@app.route('/about')
def about():
    """About Know News Net page"""
    ads = get_advertisements()
    breaking_news = get_breaking_news()
    weather = get_weather()
    return render_template('about.html', ads=ads, breaking_news=breaking_news, weather=weather)

@app.route('/contact')
def contact():
    """Contact page"""
    ads = get_advertisements()
    breaking_news = get_breaking_news()
    weather = get_weather()
    return render_template('contact.html', ads=ads, breaking_news=breaking_news, weather=weather)

@app.route('/weather')
def weather_page():
    """Weather page"""
    ads = get_advertisements()
    breaking_news = get_breaking_news()
    weather = get_weather()
    return render_template('weather.html', ads=ads, breaking_news=breaking_news, weather=weather)

# Category Pages
@app.route('/sports')
def sports():
    """Sports news page"""
    return category_articles('Sports')

@app.route('/politics')
def politics():
    """Politics news page"""
    return category_articles('Politics')

@app.route('/business')
def business():
    """Business news page"""
    return category_articles('Business')

@app.route('/local')
def local():
    """Local news page"""
    return category_articles('Local')

@app.route('/international')
def international():
    """International news page"""
    return category_articles('International')

@app.route('/technology')
def technology():
    """Technology news page"""
    return category_articles('Technology')

if __name__ == '__main__':
    # Initialize data files if they don't exist
    if not os.path.exists(ARTICLES_FILE):
        save_json_data(ARTICLES_FILE, [])
    if not os.path.exists(BREAKING_NEWS_FILE):
        save_json_data(BREAKING_NEWS_FILE, [])
    if not os.path.exists(ADS_FILE):
        save_json_data(ADS_FILE, [])
    if not os.path.exists(WEATHER_FILE):
        save_json_data(WEATHER_FILE, [])
    
    app.run(debug=True, host='0.0.0.0', port=5000)
