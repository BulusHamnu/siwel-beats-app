/* Button primary */
function Button({
  text,
  className = "",
  onclick,
}: {
  text: string;
  className?: string;
  onclick?: (...args: any[]) => void;
}) {
  return (
    <button onClick={onclick} className={`button-primary ${className}`}>
      {text}
    </button>
  );
}

export default Button;
