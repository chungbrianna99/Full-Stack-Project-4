
const DogImages = () => {
  const [dogImages, setDogImages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDogImages = async () => {
      try {
        const response = await fetch(import.meta.env.VITE_DOG_IMAGES_API_URL);
        const data = await response.json();
        setDogImages(data.message);
      } catch (error) {
        console.error('Error fetching dog images:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDogImages();
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <h1>Dog Images</h1>
      <div className="dog-images">
        {dogImages.map((image, index) => (
          <img key={index} src={image} alt={`Dog ${index + 1}`} />
        ))}
      </div>
    </div>
  );
};

export default DogImages;