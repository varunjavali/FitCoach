import { useParams } from "react-router-dom";
import AddGym from "./AddGym";

const EditGym = () => {
  const { id } = useParams();

  return <AddGym gymId={id} isEdit={true} />;
};

export default EditGym;