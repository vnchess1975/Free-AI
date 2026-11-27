import os
import sys
import py_compile
from runtime.pipeline_bridge import FreeAiPipeline

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CACHE_DIR = os.path.join(BASE_DIR, "_____py_cache______")

def warm_cache() -> list[str]:
    os.makedirs(CACHE_DIR, exist_ok=True)
    compiled = []
    for root, dirs, files in os.walk(BASE_DIR):
        dirs[:] = [d for d in dirs if d != "_____py_cache______"]
        for fname in files:
            if fname.endswith(".py"):
                src_path = os.path.join(root, fname)
                rel_name = os.path.relpath(src_path, BASE_DIR).replace(os.sep, "__") + "c"
                c_path = os.path.join(CACHE_DIR, rel_name)
                try:
                    py_compile.compile(src_path, cfile=c_path, doraise=True)
                    compiled.append(rel_name)
                except py_compile.PyCompileError:
                    pass
    return compiled

def connect_all() -> FreeAiPipeline:
    if BASE_DIR not in sys.path:
        sys.path.insert(0, BASE_DIR)
    warm_cache()
    return FreeAiPipeline()

if __name__ == "__main__":
    engine = connect_all()
    sample = engine.handle("Chao")
    print(sample)
