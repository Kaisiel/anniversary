from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler


class RangeRequestHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Accept-Ranges", "bytes")
        super().end_headers()

    def send_head(self):
        path = self.translate_path(self.path.split("?", 1)[0])

        import os
        if os.path.isfile(path):
            size = os.path.getsize(path)
            range_header = self.headers.get("Range")

            if range_header:
                try:
                    range_value = range_header.strip().lower().removeprefix("bytes=")
                    start_text, end_text = range_value.split("-", 1)
                    start = int(start_text) if start_text else 0
                    end = int(end_text) if end_text else size - 1
                    end = min(end, size - 1)

                    if start >= size or start > end:
                        self.send_error(416, "Requested Range Not Satisfiable")
                        return None

                    length = end - start + 1
                    with open(path, "rb") as source:
                        source.seek(start)
                        data = source.read(length)

                    self.send_response(206)
                    self.send_header("Content-Type", self.guess_type(path))
                    self.send_header("Content-Length", str(length))
                    self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
                    self.send_header("Accept-Ranges", "bytes")
                    self.end_headers()
                    return _RangeStream(data)
                except (ValueError, IOError):
                    pass

        return super().send_head()


class _RangeStream:
    def __init__(self, data):
        self.data = data

    def read(self, size=-1):
        if size is None or size < 0:
            result = self.data
            self.data = b""
            return result
        result = self.data[:size]
        self.data = self.data[size:]
        return result


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 4173), RangeRequestHandler)
    print("Serving with audio range support at http://127.0.0.1:4173")
    server.serve_forever()
