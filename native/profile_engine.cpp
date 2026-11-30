// LIFE AI — C++17 Native Profile & Procedural Avatar Engine
// Compiles with: g++ -O2 -std=c++17 native/profile_engine.cpp -o native/profile_engine
#include <iostream>
#include <string>
#include <vector>
#include <sstream>
#include <cmath>
#include <cstdint>
#include <iomanip>

namespace life_ai {

struct Palette {
    std::string id;
    std::string c1;
    std::string c2;
    std::string accent;
    std::string glow;
};

static const std::vector<Palette> PALETTES = {
    {"cosmic",   "#1a103c", "#4c2896", "#a88bff", "#69e5ad"},
    {"emerald",  "#092218", "#186343", "#5ce1a0", "#a6ffcb"},
    {"sunset",   "#2b101d", "#8f2d46", "#ff8a65", "#ffd54f"},
    {"ocean",    "#081c2e", "#14537d", "#47d4ff", "#80e5ff"},
    {"gold",     "#261c08", "#7a5612", "#ffd166", "#fff0a8"},
    {"crimson",  "#280911", "#7c162e", "#ff5c7c", "#ffb3c1"},
    {"neon",     "#180b2e", "#5b1fa6", "#f72585", "#4cc9f0"},
    {"midnight", "#0d1017", "#232938", "#8b9bb4", "#c4d0e3"}
};

uint64_t fnv1a_hash(const std::string& text) {
    uint64_t hash = 14695981039346656037ULL;
    for (unsigned char c : text) {
        hash ^= static_cast<uint64_t>(c);
        hash *= 1099511628211ULL;
    }
    return hash;
}

Palette get_palette(const std::string& bg) {
    for (const auto& p : PALETTES) {
        if (p.id == bg) return p;
    }
    return PALETTES[0];
}

static const char* B64_TABLE = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

std::string base64_encode(const std::string& input) {
    std::string out;
    int val = 0, valb = -6;
    for (unsigned char c : input) {
        val = (val << 8) + c;
        valb += 8;
        while (valb >= 0) {
            out.push_back(B64_TABLE[(val >> valb) & 0x3F]);
            valb -= 6;
        }
    }
    if (valb > -6) out.push_back(B64_TABLE[((val << 8) >> (valb + 8)) & 0x3F]);
    while (out.size() % 4) out.push_back('=');
    return out;
}

std::string build_svg(const std::string& style, const std::string& seed, const std::string& bg, const std::string& symbol) {
    uint64_t h = fnv1a_hash(seed + ":" + style + ":" + bg);
    Palette pal = get_palette(bg);
    std::ostringstream svg;

    svg << "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 240' width='240' height='240'>"
        << "<defs>"
        << "<linearGradient id='bg' x1='0%' y1='0%' x2='100%' y2='100%'>"
        << "<stop offset='0%' stop-color='" << pal.c1 << "'/>"
        << "<stop offset='100%' stop-color='" << pal.c2 << "'/>"
        << "</linearGradient>"
        << "<radialGradient id='glow' cx='50%' cy='42%' r='55%'>"
        << "<stop offset='0%' stop-color='" << pal.accent << "' stop-opacity='0.48'/>"
        << "<stop offset='100%' stop-color='" << pal.c1 << "' stop-opacity='0'/>"
        << "</radialGradient>"
        << "</defs>"
        << "<rect width='240' height='240' rx='52' fill='url(#bg)'/>"
        << "<circle cx='120' cy='110' r='96' fill='url(#glow)'/>";

    if (style == "pixel") {
        int cell = 24;
        int offset = 36;
        for (int y = 0; y < 7; ++y) {
            for (int x = 0; x < 4; ++x) {
                bool on = ((h >> ((y * 4 + x) % 60)) & 1ULL) != 0;
                if (on) {
                    std::string col = ((x + y) % 2 == 0) ? pal.accent : pal.glow;
                    int px1 = offset + x * cell;
                    int px2 = offset + (6 - x) * cell;
                    int py = offset + y * cell;
                    svg << "<rect x='" << px1 << "' y='" << py << "' width='" << (cell - 3)
                        << "' height='" << (cell - 3) << "' rx='5' fill='" << col << "' fill-opacity='0.88'/>";
                    if (px2 != px1) {
                        svg << "<rect x='" << px2 << "' y='" << py << "' width='" << (cell - 3)
                            << "' height='" << (cell - 3) << "' rx='5' fill='" << col << "' fill-opacity='0.88'/>";
                    }
                }
            }
        }
    } else if (style == "cyber") {
        svg << "<polygon points='120,26 198,71 198,169 120,214 42,169 42,71' fill='none' stroke='"
            << pal.accent << "' stroke-width='3' stroke-opacity='0.65'/>"
            << "<polygon points='120,48 178,82 178,158 120,192 62,158 62,82' fill='none' stroke='"
            << pal.glow << "' stroke-width='2' stroke-dasharray='8 6' stroke-opacity='0.75'/>";
        for (int i = 0; i < 6; ++i) {
            int r = 20 + static_cast<int>((h >> (i * 5)) & 0x1F);
            int cx = 65 + (i % 3) * 55;
            int cy = 75 + (i / 3) * 90;
            svg << "<circle cx='" << cx << "' cy='" << cy << "' r='" << (r / 4)
                << "' fill='" << pal.glow << "' fill-opacity='0.7'/>";
        }
    } else if (style == "geometric") {
        for (int i = 0; i < 5; ++i) {
            int rot = static_cast<int>((h >> (i * 7)) % 90);
            int size = 140 - i * 22;
            int pos = 120 - size / 2;
            std::string stroke = (i % 2 == 0) ? pal.accent : pal.glow;
            svg << "<rect x='" << pos << "' y='" << pos << "' width='" << size << "' height='" << size
                << "' rx='16' fill='none' stroke='" << stroke << "' stroke-width='2.4' stroke-opacity='0.72' "
                << "transform='rotate(" << rot << " 120 120)'/>";
        }
    } else {
        // Default: Cosmic Orbital Rings
        svg << "<circle cx='120' cy='120' r='82' fill='none' stroke='" << pal.accent
            << "' stroke-width='2' stroke-opacity='0.45' stroke-dasharray='10 8'/>"
            << "<circle cx='120' cy='120' r='62' fill='none' stroke='" << pal.glow
            << "' stroke-width='2.5' stroke-opacity='0.65'/>"
            << "<circle cx='120' cy='120' r='42' fill='" << pal.c1 << "' fill-opacity='0.65' stroke='"
            << pal.accent << "' stroke-width='2'/>";
        for (int i = 0; i < 8; ++i) {
            double angle = (i * 45.0 + static_cast<double>(h % 45)) * 3.14159265 / 180.0;
            int rad = (i % 2 == 0) ? 82 : 62;
            int sx = 120 + static_cast<int>(std::cos(angle) * rad);
            int sy = 120 + static_cast<int>(std::sin(angle) * rad);
            svg << "<circle cx='" << sx << "' cy='" << sy << "' r='" << ((i % 2 == 0) ? 5 : 4)
                << "' fill='" << ((i % 2 == 0) ? pal.glow : pal.accent) << "'/>";
        }
    }

    if (!symbol.empty()) {
        svg << "<circle cx='120' cy='120' r='44' fill='" << pal.c1 << "' fill-opacity='0.78' stroke='"
            << pal.accent << "' stroke-width='2.2'/>"
            << "<text x='120' y='136' text-anchor='middle' font-size='44' fill='#ffffff' "
            << "font-family='Segoe UI Emoji, Apple Color Emoji, Inter, sans-serif'>" << symbol << "</text>";
    }

    svg << "</svg>";
    return "data:image/svg+xml;base64," + base64_encode(svg.str());
}

} // namespace life_ai

int main(int argc, char* argv[]) {
    std::string style = (argc > 1) ? argv[1] : "cosmic";
    std::string seed = (argc > 2) ? argv[2] : "life-ai";
    std::string bg = (argc > 3) ? argv[3] : "cosmic";
    std::string symbol = (argc > 4) ? argv[4] : "";

    std::string data_uri = life_ai::build_svg(style, seed, bg, symbol);
    std::cout << "{\"ok\":true,\"engine\":\"c++17\",\"style\":\"" << style
              << "\",\"bg\":\"" << bg << "\",\"dataUri\":\"" << data_uri << "\"}" << std::endl;
    return 0;
}
