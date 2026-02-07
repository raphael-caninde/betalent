"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const ModalRedirectBrowser = dynamic(() => import('../molecules/ModalRedirectBrowser'), {ssr: false})

export default function RedirectToDefaultBrowser() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (navigator.userAgent.match(/Instagram/i) || navigator.userAgent.match(/Gmail/i)) {
      if (navigator.userAgent.match(/iPad|iPhone|iPod/i)  || /iPad|iPhone|iPod/.test(navigator.userAgent)) {
        // Para dispositivos IOS
        setIsModalOpen(true);
      } else {
        // Para outros dispositivos
        const currentUrl = window.location.pathname;
        const link = document.createElement('a');
        link.href =  `https://sofoto.com.br${currentUrl}`;
        link.download = '';
        link.click();
      }
    }
  }, []);

  return (
    <>
      {isModalOpen && <ModalRedirectBrowser open={isModalOpen} setIsOpen={setIsModalOpen} />}
    </>
  );
}
