import type { SVGAttributes } from "react";

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg {...props} viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
            <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M20 2 35 10.5v19L20 38 5 29.5v-19L20 2Zm0 4.1L9.6 12 20 18l10.4-6L20 6.1ZM9.2 15.2v11.9l8.6 4.9V20.1l-8.6-4.9Zm21.6 0-8.6 4.9v11.9l8.6-4.9V15.2ZM20 21.8l-8.6-4.9v10.1l8.6 4.9 8.6-4.9V16.9L20 21.8Z"
            />
        </svg>
    );
}
