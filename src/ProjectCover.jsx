import './project-covers.css';

// Presentation only: each card uses an optimized WebP derived from the original project export;
// full-resolution originals remain untouched for ProjectDialog and ImageViewer.
const editions = new Set(['crm', 'operator-panel', 'notiman', 'simotel-lite', 'dadmashop', 'dadmatech']);
const mobileEditions = {
  'simcartel-mobile': [1, 0],
  'operator-mobile': [0, 1],
  'helpical-mobile': [0, 1],
};
// These exports include a charcoal canvas outside the actual app frame.
// Clip that canvas in the presentation; keep the original files untouched.
const mobileScreenCrops = {
  'operator-mobile': {
    0: { left: 14, top: 6, width: 393, height: 852 },
    1: { left: 14, top: 6, width: 393, height: 850 },
  },
};

export function ProjectCover({ project, title, eager = false, priority = false, caption }) {
  const mobileScreens = mobileEditions[project.id];
  const edition = mobileScreens || editions.has(project.id) ? project.id : 'default';
  const src = project.cardCover || project.cover;
  const width = project.cardCoverWidth || project.coverWidth;
  const height = project.cardCoverHeight || project.coverHeight;

  const imageProps = {
    src,
    width,
    height,
    loading: eager ? 'eager' : 'lazy',
    fetchPriority: priority ? 'high' : 'auto',
    decoding: 'async',
  };

  return (
    <div
      className={`cover-art cover-art--${edition}${mobileScreens ? ' cover-art--mobile' : ''}${caption ? ' cover-art--framed' : ''}`}
    >
      {caption}
      <div className="cover-art__media">
        {mobileScreens ? (
          mobileScreens.map((imageIndex, i) => {
            const image = project.images[imageIndex];
            const optimized = project.cardMobileCovers?.[imageIndex];
            const crop = mobileScreenCrops[project.id]?.[imageIndex];
            const cropStyle = crop
              ? {
                  position: 'absolute',
                  width: `${(image.width / crop.width) * 100}%`,
                  height: `${(image.height / crop.height) * 100}%`,
                  maxWidth: 'none',
                  left: `${(-crop.left / crop.width) * 100}%`,
                  top: `${(-crop.top / crop.height) * 100}%`,
                }
              : undefined;
            return (
              <div
                key={image.src}
                className={`cover-art__mobile-screen${i ? ' cover-art__mobile-screen--secondary' : ''}`}
                style={crop ? { aspectRatio: `${crop.width} / ${crop.height}` } : undefined}
                aria-hidden={i ? true : undefined}
              >
                <img
                  src={optimized?.src || image.src}
                  width={optimized?.width || image.width}
                  height={optimized?.height || image.height}
                  style={cropStyle}
                  alt={i ? '' : title}
                  loading={imageProps.loading}
                  decoding="async"
                />
              </div>
            );
          })
        ) : (
          <>
            <div className="cover-art__screen">
              <img {...imageProps} alt={title} />
            </div>
            {edition === 'notiman' && (
              <div className="cover-art__detail" aria-hidden="true">
                <img
                  src={src}
                  width={width}
                  height={height}
                  alt=""
                  loading={eager ? 'eager' : 'lazy'}
                  decoding="async"
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
