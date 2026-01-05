const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

app.set('view engine', 'ejs');
app.use('/music', express.static(path.join(__dirname, 'music')));

// Fungsi Auto-Scan (Sama seperti sebelumnya)
const updateMusicData = () => {
    const musicDir = path.join(__dirname, 'music');
    const jsonPath = path.join(__dirname, 'data', 'songs.json');
    let playlist = [];

    if (!fs.existsSync(musicDir)) fs.mkdirSync(musicDir);

    const artists = fs.readdirSync(musicDir);
    artists.forEach((artist) => {
        const artistPath = path.join(musicDir, artist);
        if (fs.lstatSync(artistPath).isDirectory()) {
            const songs = fs.readdirSync(artistPath).filter(file => file.endsWith('.mp3'));
            songs.forEach(song => {
                playlist.push({
                    artist: artist,
                    title: song.replace('.mp3', ''),
                    path: `/music/${artist}/${song}`
                });
            });
        }
    });

    if (!fs.existsSync(path.join(__dirname, 'data'))) fs.mkdirSync(path.join(__dirname, 'data'));
    fs.writeFileSync(jsonPath, JSON.stringify(playlist, null, 2));
    return playlist;
};

// Update data saat server start
updateMusicData();



// ROUTE 1: Pilih Artis
app.get('/', (req, res) => {
    const rawData = fs.readFileSync(path.join(__dirname, 'data', 'songs.json'));
    const playlist = JSON.parse(rawData);
    
    // Ambil daftar nama artis unik
    const artists = [...new Set(playlist.map(item => item.artist))];
    res.render('index', { artists });
});

// ROUTE 2: Pilih Lagu berdasarkan Artis
app.get('/artist/:name', (req, res) => {
    const artistName = req.params.name;
    const rawData = fs.readFileSync(path.join(__dirname, 'data', 'songs.json'));
    const allSongs = JSON.parse(rawData);
    
    // Filter lagu yang hanya milik artis ini
    const artistSongs = allSongs.filter(s => s.artist === artistName);
    res.render('artist', { artistName, songs: artistSongs });
});

app.listen(3000, () => console.log('Server: http://localhost:3000'));