export const getProfileImage = (base64) => {
    if (!base64) return null;
    let image = String(base64).trim();
    // Some API responses return the data URL as a quoted string, for example
    // `"data:image/png;base64,..."`. Remove only the matching outer quotes.
    if (
        image.length >= 2 &&
        ((image.startsWith('"') && image.endsWith('"')) ||
            (image.startsWith("'") && image.endsWith("'")))
    ) {
        image = image.slice(1, -1).trim();
    }

    if (!image) return null;

    // Already complete image data URL
    if (image.startsWith("data:image/")) {
        return image;
    }

    // Raw PNG
    if (image.startsWith("iVBORw0KGgo")) {
        return `data:image/png;base64,${image}`;
    }

    // Raw JPEG
    if (image.startsWith("/9j/")) {
        return `data:image/jpeg;base64,${image}`;
    }

    // Raw WebP
    if (image.startsWith("UklGR")) {
        return `data:image/webp;base64,${image}`;
    }

    // Raw GIF
    if (image.startsWith("R0lGOD")) {
        return `data:image/gif;base64,${image}`;
    }

    console.log("Unknown image format:", image.substring(0, 50));

    return null;
};
