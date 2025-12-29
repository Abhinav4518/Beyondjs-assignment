const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { Sequelize, DataTypes } = require('sequelize');
const axios = require('axios');
const cheerio = require('cheerio');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: './database.sqlite', 
    logging: false
});

const Article = sequelize.define('Article', {
    title: { type: DataTypes.STRING, allowNull: false },
    content: { type: DataTypes.TEXT, allowNull: false },
    original_url: { type: DataTypes.STRING, unique: true },
    updated_content: DataTypes.TEXT, 
    reference_links: DataTypes.TEXT  
});


sequelize.sync().then(() => console.log("Database & Tables created!"));


app.get('/api/scrape-init', async (req, res) => {
    try {
        console.log("Scraping BeyondChats...");
        const { data } = await axios.get('https://beyondchats.com/blogs/');
        const $ = cheerio.load(data);
        
       
        const links = [];
        $('a').each((i, el) => {
            const href = $(el).attr('href');
            if (href && href.includes('/blogs/')) links.push(href);
        });

        const uniqueLinks = [...new Set(links)].slice(0, 5);
        let count = 0;

        for (const link of uniqueLinks) {
            const exists = await Article.findOne({ where: { original_url: link } });
            if (exists) continue;

            const { data: pageData } = await axios.get(link);
            const $$ = cheerio.load(pageData);
            
            const title = $$('h1').first().text().trim() || 'Untitled';
            const content = $$('body').text().trim().substring(0, 5000); 

            await Article.create({ title, content, original_url: link });
            count++;
        }

        res.json({ message: `Scraped ${count} new articles` });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/articles', async (req, res) => {
    const articles = await Article.findAll();
    res.json(articles);
});

app.put('/api/articles/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await Article.update(req.body, { where: { id } });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));