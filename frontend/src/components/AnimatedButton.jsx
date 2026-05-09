import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export default function AnimatedButton({ children, ...props }) {
  return (
    <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
      <Button {...props}>{children}</Button>
    </motion.div>
  );
}

