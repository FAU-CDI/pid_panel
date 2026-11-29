import "../styles/Pagination.css";
import { useTranslation } from "react-i18next";


export default function Pagination({

    previousOffset,

    nextOffset,

    onPageChange,

}) {
    const { t } = useTranslation();

    return (

        <div className="pagination">

            <button

                disabled={previousOffset === null}

                onClick={() =>
                    onPageChange(previousOffset)
                }

            >

                {t("previous")}

            </button>

            <button

                disabled={nextOffset === null}

                onClick={() =>
                    onPageChange(nextOffset)
                }

            >

                {t("next")}

            </button>

        </div>

    );

}